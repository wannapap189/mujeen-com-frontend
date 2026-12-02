import {createHash,randomBytes,randomUUID} from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type {Locale} from '@mujeen/content/types';
import {database,transaction} from './db.ts';
import {hashPassword} from './auth.ts';
import {fail,publicOrigin,rateLimit,stringField} from './http.ts';
const hash=(v:string)=>createHash('sha256').update(v).digest('hex');
// Explicit local-only outbox. Tokens never appear in an API response or a public directory.
export function recoveryMode(){
 return process.env.MAIL_DELIVERY==='local'&&['localhost','127.0.0.1','[::1]'].includes(new URL(publicOrigin()).hostname)?'local':'unavailable';
}
export async function requestReset(body:Record<string,unknown>,locale:Locale){
 if(recoveryMode()==='unavailable')fail(503,'RECOVERY_UNAVAILABLE','Reset delivery is not configured.');
 const email=stringField(body.email,'email',3,254).toLowerCase();
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))fail(400,'INVALID_INPUT','Invalid email.');
 rateLimit('reset-global',30,60*60*1000);rateLimit('reset:'+email,3,15*60*1000);
 const db=database(),row=db.prepare("SELECT id FROM users WHERE email=? AND email NOT LIKE '%@line.local.invalid'").get(email) as {id:string}|undefined;
 if(row){
  const token=randomBytes(32).toString('hex'),expiresAt=Date.now()+30*60*1000;
  const resetUrl=publicOrigin()+(locale==='th'?'':'/'+locale)+'/my-mujeen/?mode=reset#token='+token;
  const folder=path.resolve(process.env.MAIL_OUTBOX_PATH||path.join(process.cwd(),'.data','mail-outbox'));
  fs.mkdirSync(folder,{recursive:true});
  const file=path.join(folder,randomUUID()+'.json');
  transaction(db=>{db.prepare('DELETE FROM password_resets WHERE user_id=? OR expires_at<=?').run(row.id,Date.now());db.prepare('INSERT INTO password_resets VALUES(?,?,?)').run(hash(token),row.id,expiresAt);});
  try{fs.writeFileSync(file,JSON.stringify({to:email,subject:'MUJEEN password reset',resetUrl,expiresAt},null,2),{flag:'wx',mode:0o600});}
  catch(error){db.prepare('DELETE FROM password_resets WHERE token_hash=?').run(hash(token));throw error;}
 }
 return {ok:true,delivery:'local'};
}
export async function resetPassword(body:Record<string,unknown>){
 rateLimit('reset-consume-global',80,15*60*1000);
 const token=stringField(body.token,'token',64,64);
 if(!/^[a-f0-9]{64}$/.test(token))fail(400,'INVALID_RESET','Invalid reset link.');
 if(typeof body.password!=='string'||body.password.length<12||Buffer.byteLength(body.password,'utf8')>256)fail(400,'PASSWORD_LENGTH','Invalid password length.');
 const tokenHash=hash(token),db=database();
 if(!db.prepare('SELECT 1 FROM password_resets WHERE token_hash=? AND expires_at>?').get(tokenHash,Date.now()))fail(400,'INVALID_RESET','Expired or used reset link.');
 const passwordHash=await hashPassword(body.password);
 transaction(db=>{
  const row=db.prepare('SELECT user_id FROM password_resets WHERE token_hash=? AND expires_at>?').get(tokenHash,Date.now()) as {user_id:string}|undefined;
  if(!row)fail(400,'INVALID_RESET','Expired or used reset link.');
  db.prepare('UPDATE users SET password_hash=? WHERE id=?').run(passwordHash,row.user_id);
  db.prepare('DELETE FROM password_resets WHERE user_id=?').run(row.user_id);
  db.prepare('DELETE FROM sessions WHERE user_id=?').run(row.user_id);
  db.prepare('DELETE FROM oauth_flows WHERE user_id=?').run(row.user_id);
 });
 return {ok:true};
}
