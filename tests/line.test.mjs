import test from 'node:test';
import assert from 'node:assert/strict';
process.env.DATABASE_PATH=':memory:';
process.env.APP_ORIGIN='http://127.0.0.1:3000';
process.env.REGISTRATION_ENABLED='true';
const {startLine,finishLine,safeReturnTo,lineAvailable}=await import('../apps/backend/src/server/line.ts');
const {database,closeDatabase}=await import('../apps/backend/src/server/db.ts');
const {currentUser,register}=await import('../apps/backend/src/server/auth.ts');
const origin=process.env.APP_ORIGIN,originalFetch=globalThis.fetch;
const request=(path,cookie='')=>new Request(origin+path,{headers:{Cookie:cookie}});
function start(extra='',session=''){const r=startLine(request('/api/v1/auth/line/start?returnTo=%2Ftarot%2F'+extra,session),'th');return {url:new URL(r.headers.get('location')),cookie:r.headers.get('set-cookie').split(';')[0],r};}
function callback(s,cookie=s.cookie){return request('/api/v1/auth/line/callback?state='+s.url.searchParams.get('state')+'&code=test-code',cookie);}
function mockIdentity(subject='U'+'a'.repeat(32),badNonce=false){globalThis.fetch=async(url,options)=>{const params=new URLSearchParams(options.body);if(String(url).endsWith('/token')){assert.ok(params.get('code_verifier').length>=43);assert.equal(params.get('redirect_uri'),origin+'/api/v1/auth/line/callback');return Response.json({id_token:'verified-in-the-next-call'})}assert.equal(String(url),'https://api.line.me/oauth2/v2.1/verify');assert.equal(params.get('client_id'),'123456');const nonce=params.get('nonce');assert.ok(nonce);return Response.json({iss:'https://access.line.me',aud:'123456',exp:Math.floor(Date.now()/1000)+600,nonce:badNonce?'wrong':nonce,sub:subject,name:'Test reader'})};}
test('LINE authorization binds the browser, verifies identity and resists replay/account takeover',async t=>{
 try{
  await t.test('disabled until credentials exist; return URLs remain on permitted MUJEEN pages',()=>{delete process.env.LINE_CHANNEL_ID;delete process.env.LINE_CHANNEL_SECRET;assert.equal(lineAvailable(),false);assert.throws(()=>start(),/not been configured/);for(const input of ['https://evil.test','//evil.test','/\\evil.test','/api/private/','/tarot/../../evil'])assert.equal(safeReturnTo(input,'en'),'/en/my-mujeen/');assert.equal(safeReturnTo('/zh/tarot/?cards=1','zh'),'/zh/tarot/?cards=1');});
  process.env.LINE_CHANNEL_ID='123456';process.env.LINE_CHANNEL_SECRET='test-only-not-a-real-secret';
  let existing;
  await t.test('PKCE, state and nonce are distinct, browser-bound and single use',async()=>{const s=start();assert.equal(s.url.origin,'https://access.line.me');assert.equal(s.url.searchParams.get('code_challenge_method'),'S256');assert.notEqual(s.url.searchParams.get('state'),s.url.searchParams.get('nonce'));assert.match(s.r.headers.get('set-cookie'),/HttpOnly; SameSite=Lax/);await assert.rejects(()=>finishLine(callback(s,'mujeen_line_flow='+'f'.repeat(64))),/invalid or expired/);mockIdentity();const response=await finishLine(callback(s));assert.equal(response.status,303);assert.equal(response.headers.get('location'),'/tarot/');const cookie=response.headers.getSetCookie().find(c=>c.startsWith('mujeen_session=')).split(';')[0];existing=currentUser(request('/',cookie));assert.ok(existing?.id);assert.equal(existing.email,'');assert.equal(database().prepare('SELECT count(*) AS n FROM identities').get().n,1);await assert.rejects(()=>finishLine(callback(s)),/invalid or expired/);});
  await t.test('a false nonce cannot create a new member',async()=>{const s=start();mockIdentity('U'+'b'.repeat(32),true);await assert.rejects(()=>finishLine(callback(s)),/verification failed/);assert.equal(database().prepare('SELECT count(*) AS n FROM users').get().n,1);});
  await t.test('explicit linking cannot take a LINE identity from another account',async()=>{const member=await register({name:'Another member',email:'second@example.invalid',password:'test-password-long-enough'},'en');const session=member.cookie.split(';')[0],s=start('',session);mockIdentity();await assert.rejects(()=>finishLine(callback(s,s.cookie+'; '+session)),/another MUJEEN account/);assert.equal(database().prepare('SELECT user_id FROM identities').get().user_id,existing.id);});
  await t.test('cancellation consumes the flow without creating identities',async()=>{const s=start(),r=await finishLine(request('/api/v1/auth/line/callback?state='+s.url.searchParams.get('state')+'&error=access_denied',s.cookie));assert.equal(r.status,303);assert.ok(r.headers.get('location').endsWith('?line=cancelled'));assert.equal(database().prepare('SELECT count(*) AS n FROM identities').get().n,1);});
 }finally{globalThis.fetch=originalFetch;closeDatabase();}
});
