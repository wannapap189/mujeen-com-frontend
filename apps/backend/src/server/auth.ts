import { createHash, randomBytes, randomUUID, scrypt, timingSafeEqual } from "node:crypto";
import type { User, Locale } from "@mujeen/content/types";
import { database } from "./db.ts";
import { fail, publicOrigin, rateLimit, stringField } from "./http.ts";
type UserRow={id:string;email:string;name:string;password_hash:string;locale:Locale;interests:string};
const SESSION_AGE=7*24*60*60*1000;
export const COOKIE="mujeen_session";
const digest=(value:string)=>createHash("sha256").update(value).digest("hex");
async function derive(password:string,salt:string):Promise<Buffer>{
  return new Promise((resolve,reject)=>scrypt(password,salt,64,{N:16384,r:8,p:1,maxmem:64*1024*1024},(e,key)=>e?reject(e):resolve(key)));
}
export async function hashPassword(password:string) {
  const salt=randomBytes(16).toString("hex");
  return "scrypt$"+salt+"$"+(await derive(password,salt)).toString("hex");
}
export async function matchesPassword(password:string,stored:string) {
  const [algorithm,salt,hash]=stored.split("$");
  if(algorithm!=="scrypt"||!/^[a-f0-9]{32}$/.test(salt||"")||!/^[a-f0-9]{128}$/.test(hash||""))return false;
  const actual=await derive(password,salt);
  return timingSafeEqual(actual,Buffer.from(hash,"hex"));
}
export function safeUser(row:UserRow):User {
  return {id:row.id,email:row.email.endsWith('@line.local.invalid')?'':row.email,name:row.name,locale:row.locale,interests:JSON.parse(row.interests)};
}
export function sessionToken(request:Request):string|null {
  const item=(request.headers.get("cookie")||"").split(";").map(s=>s.trim()).find(s=>s.startsWith(COOKIE+"="));
  const token=item?.slice(COOKIE.length+1);
  return token&&/^[a-f0-9]{64}$/.test(token)?token:null;
}
export function currentUser(request:Request):User|null {
  const token=sessionToken(request);if(!token)return null;
  const row=database().prepare("SELECT users.* FROM users JOIN sessions ON sessions.user_id=users.id WHERE sessions.token_hash=? AND sessions.expires_at>?").get(digest(token),Date.now()) as UserRow|undefined;
  return row?safeUser(row):null;
}
export function requireUser(request:Request):User {
  const user=currentUser(request);if(!user)fail(401,"AUTH_REQUIRED","Sign in to continue.");return user;
}
export function sessionCookie(token:string,maxAge=SESSION_AGE/1000) {
  const secure=process.env.COOKIE_SECURE==="true"||(process.env.COOKIE_SECURE!=="false"&&publicOrigin().startsWith("https:"));
  return COOKIE+"="+token+"; Path=/; HttpOnly; SameSite=Lax; Max-Age="+maxAge+(secure?"; Secure":"");
}
export function newSession(userId:string) {
  const db=database();db.prepare("DELETE FROM sessions WHERE expires_at<=?").run(Date.now());
  const token=randomBytes(32).toString("hex");
  db.prepare("INSERT INTO sessions(token_hash,user_id,expires_at) VALUES(?,?,?)").run(digest(token),userId,Date.now()+SESSION_AGE);
  return sessionCookie(token);
}
export function revokeSession(request:Request) {
  const token=sessionToken(request);if(token)database().prepare("DELETE FROM sessions WHERE token_hash=?").run(digest(token));
}
function credentials(body:Record<string,unknown>) {
  const email=stringField(body.email,"email",3,254).toLowerCase();
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.endsWith('@line.local.invalid'))fail(400,"INVALID_INPUT","Invalid email.");
  if(typeof body.password!=="string"||body.password.length<12||Buffer.byteLength(body.password,"utf8")>256)fail(400,"PASSWORD_LENGTH","Use a password of at least 12 characters and at most 256 bytes.");
  return {email,password:body.password};
}
export async function register(body:Record<string,unknown>,locale:Locale) {
  if(process.env.REGISTRATION_ENABLED!=="true" && process.env.NODE_ENV==="production")fail(503,"REGISTRATION_DISABLED","Registration is not enabled.");
  rateLimit("registration-global",30,60*60*1000);
  const {email,password}=credentials(body),name=stringField(body.name,"name",1,80);
  const hashed=await hashPassword(password),id=randomUUID();
  const result=database().prepare("INSERT OR IGNORE INTO users(id,email,name,password_hash,locale,created_at) VALUES(?,?,?,?,?,?)").run(id,email,name,hashed,locale,Date.now());
  if(!result.changes)fail(409,"REGISTRATION_FAILED","Unable to create this account. Try signing in.");
  return {user:currentUserById(id),cookie:newSession(id)};
}
function currentUserById(id:string){return safeUser(database().prepare("SELECT * FROM users WHERE id=?").get(id) as UserRow);}
export async function login(body:Record<string,unknown>) {
  const {email,password}=credentials(body);
  rateLimit("login-global",200,15*60*1000);rateLimit("login:"+email,10,15*60*1000);
  const row=database().prepare("SELECT * FROM users WHERE email=?").get(email) as UserRow|undefined;
  const placeholder="scrypt$"+"0".repeat(32)+"$"+"0".repeat(128);
  const valid=await matchesPassword(password,row?.password_hash||placeholder);
  if(!row||!valid)fail(401,"INVALID_CREDENTIALS","Email or password is incorrect.");
  return {user:safeUser(row),cookie:newSession(row.id)};
}
