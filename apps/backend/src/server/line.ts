import {createHash,randomBytes,randomUUID,timingSafeEqual} from 'node:crypto';
import type {Locale} from '@mujeen/content/types';
import {database,transaction} from './db.ts';
import {currentUser,newSession,revokeSession} from './auth.ts';
import {fail,publicOrigin,rateLimit} from './http.ts';
import {taskReturnTo} from '@mujeen/content/journeys';
const hash=(s:string)=>createHash('sha256').update(s).digest('hex'),FLOW_COOKIE='mujeen_line_flow';
type Flow={cookie_hash:string;nonce:string;verifier:string;user_id:string|null;locale:Locale;return_to:string;expires_at:number};
export const lineAvailable=()=>!!process.env.LINE_CHANNEL_ID&&!!process.env.LINE_CHANNEL_SECRET;
export function safeReturnTo(input:string|null,locale:Locale){
 const fallback=(locale==='th'?'':'/'+locale)+'/my-mujeen/';
 const task=taskReturnTo(input);if(task)return task;
 if(!input||!/^\/(?:en\/|zh\/)?(?:my-mujeen|tarot)\/(?:\?[^#\\]*)?(?:#[^\\]*)?$/.test(input))return fallback;
 const url=new URL(input,publicOrigin());return url.origin===publicOrigin()?url.pathname+url.search+url.hash:fallback;
}
function flowCookie(value:string,age=600){return FLOW_COOKIE+'='+value+'; Path=/api/v1/auth/line; HttpOnly; SameSite=Lax; Max-Age='+age+(publicOrigin().startsWith('https:')?'; Secure':'');}
function redirect(to:string,cookies:string[]=[]){const headers=new Headers({'Location':to,'Cache-Control':'no-store','Referrer-Policy':'no-referrer'});for(const c of cookies)headers.append('Set-Cookie',c);return new Response(null,{status:303,headers});}
export function startLine(request:Request,locale:Locale){
 if(!lineAvailable())fail(503,'LINE_UNAVAILABLE','LINE Login has not been configured.');
 rateLimit('line-start',200,15*60*1000);
 const url=new URL(request.url),state=randomBytes(32).toString('hex'),cookie=randomBytes(32).toString('hex'),nonce=randomBytes(32).toString('hex'),verifier=randomBytes(48).toString('base64url');
 const now=Date.now(),db=database();db.prepare('DELETE FROM oauth_flows WHERE expires_at<=?').run(now);
 db.prepare('INSERT INTO oauth_flows(state_hash,cookie_hash,nonce,verifier,user_id,locale,return_to,expires_at) VALUES(?,?,?,?,?,?,?,?)').run(hash(state),hash(cookie),nonce,verifier,currentUser(request)?.id||null,locale,safeReturnTo(url.searchParams.get('returnTo'),locale),now+600000);
 const auth=new URL('https://access.line.me/oauth2/v2.1/authorize');
 const fields={response_type:'code',client_id:process.env.LINE_CHANNEL_ID!,redirect_uri:publicOrigin()+'/api/v1/auth/line/callback',state,scope:'openid profile',nonce,code_challenge:createHash('sha256').update(verifier).digest('base64url'),code_challenge_method:'S256',ui_locales:locale==='zh'?'zh-TW':locale};
 for(const [k,v]of Object.entries(fields))auth.searchParams.set(k,v);
 if(process.env.LINE_ADD_FRIEND_OPTION==='true')auth.searchParams.set('bot_prompt','normal');
 return redirect(auth.href,[flowCookie(cookie)]);
}
async function postLine(endpoint:string,body:Record<string,string>){
 const r=await fetch('https://api.line.me/oauth2/v2.1/'+endpoint,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(body),signal:AbortSignal.timeout(10000),redirect:'error'});
 if(!r.ok)fail(502,'LINE_AUTH_FAILED','LINE could not verify this sign-in. Please start again.');
 return await r.json() as Record<string,unknown>;
}
export async function finishLine(request:Request){
 if(!lineAvailable())fail(503,'LINE_UNAVAILABLE','LINE Login has not been configured.');
 const u=new URL(request.url),state=u.searchParams.get('state')||'',cookie=(request.headers.get('cookie')||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(FLOW_COOKIE+'='))?.slice(FLOW_COOKIE.length+1)||'';
 if(!/^[a-f0-9]{64}$/.test(state)||!/^[a-f0-9]{64}$/.test(cookie))fail(400,'LINE_STATE','Please start LINE sign-in again.');
 const flow=transaction(db=>{const row=db.prepare('SELECT * FROM oauth_flows WHERE state_hash=? AND expires_at>?').get(hash(state),Date.now()) as Flow|undefined;if(!row||!timingSafeEqual(Buffer.from(row.cookie_hash,'hex'),Buffer.from(hash(cookie),'hex')))fail(400,'LINE_STATE','The sign-in session is invalid or expired.');db.prepare('DELETE FROM oauth_flows WHERE state_hash=?').run(hash(state));return row;});
 if(u.searchParams.has('error'))return redirect((flow.locale==='th'?'':'/'+flow.locale)+'/my-mujeen/?line=cancelled',[flowCookie('',0)]);
 const code=u.searchParams.get('code');if(!code||code.length>2048)fail(400,'LINE_AUTH_FAILED','Authorization code missing.');
 if(flow.user_id&&currentUser(request)?.id!==flow.user_id)fail(403,'LINE_LINK_SESSION','Sign in to the same MUJEEN account and try linking again.');
 const token=await postLine('token',{grant_type:'authorization_code',code,redirect_uri:publicOrigin()+'/api/v1/auth/line/callback',client_id:process.env.LINE_CHANNEL_ID!,client_secret:process.env.LINE_CHANNEL_SECRET!,code_verifier:flow.verifier});
 if(typeof token.id_token!=='string')fail(502,'LINE_AUTH_FAILED','Identity token missing.');
 const identity=await postLine('verify',{id_token:token.id_token,client_id:process.env.LINE_CHANNEL_ID!,nonce:flow.nonce});
 if(identity.iss!=='https://access.line.me'||identity.aud!==process.env.LINE_CHANNEL_ID||typeof identity.exp!=='number'||identity.exp*1000<=Date.now()||identity.nonce!==flow.nonce||typeof identity.sub!=='string'||!/^U[a-f0-9]{32}$/.test(identity.sub))fail(502,'LINE_AUTH_FAILED','Identity verification failed.');
 const subject=identity.sub,name=typeof identity.name==='string'?identity.name.trim().slice(0,80):'MUJEEN member';
 const userId=transaction(db=>{
  const linked=db.prepare("SELECT user_id FROM identities WHERE provider='line' AND subject=?").get(subject) as {user_id:string}|undefined;
  if(linked){if(flow.user_id&&linked.user_id!==flow.user_id)fail(409,'LINE_ALREADY_LINKED','This LINE identity is linked to another MUJEEN account.');return linked.user_id;}
  if(flow.user_id&&db.prepare("SELECT 1 FROM identities WHERE provider='line' AND user_id=?").get(flow.user_id))fail(409,'LINE_ALREADY_LINKED','This account already has a LINE identity.');
  if(!flow.user_id&&process.env.REGISTRATION_ENABLED!=='true'&&process.env.NODE_ENV==='production')fail(503,'REGISTRATION_DISABLED','New accounts are not enabled.');
  const id=flow.user_id||randomUUID();
  if(!flow.user_id)db.prepare('INSERT INTO users(id,email,name,password_hash,locale,created_at) VALUES(?,?,?,?,?,?)').run(id,hash(subject)+'@line.local.invalid',name||'MUJEEN member','line-only',flow.locale,Date.now());
  db.prepare("INSERT INTO identities(provider,subject,user_id,created_at) VALUES('line',?,?,?)").run(subject,id,Date.now());return id;
 });
 revokeSession(request);
 return redirect(flow.return_to,[flowCookie('',0),newSession(userId)]);
}
