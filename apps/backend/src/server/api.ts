import { randomUUID } from "node:crypto";
import catalogData from "@mujeen/content/catalog" with {type:"json"};
import gameData from "@mujeen/content/game-answers" with {type:"json"};
import tarotData from '@mujeen/content/tarot-readings' with {type:'json'};
import type { Catalog,Locale,QuizAnswer,QuizQuestion,Booking } from "@mujeen/content/types";
import { interests } from "@mujeen/content/types";
import { database,transaction } from "./db.ts";
import { currentUser,requireUser,register,login,revokeSession,sessionCookie } from "./auth.ts";
import { assertOrigin,errorResponse,fail,json,rateLimit,readJson,stringField } from "./http.ts";
import {lineAvailable,startLine,finishLine} from './line.ts';
type Question=QuizQuestion&{correct:number;explanation:string};
const catalogs=catalogData as Record<Locale,Catalog>;
const games=gameData as Record<Locale,Question[]>;
export function getLocale(url:URL):Locale {
  const locale=url.searchParams.get("locale")||"th";
  if(!["th","en","zh"].includes(locale))fail(400,"INVALID_LOCALE","Use th, en or zh.");
  return locale as Locale;
}
function points(userId:string) {return (database().prepare("SELECT COALESCE(SUM(points),0) AS points FROM points_ledger WHERE user_id=?").get(userId) as {points:number}).points;}
function answerRows(userId:string,locale:Locale):QuizAnswer[] {
  return (database().prepare("SELECT * FROM quiz_answers WHERE user_id=?").all(userId) as {question_id:string;choice:number;correct_index:number;awarded:number}[]).map(row=>({
    questionId:row.question_id,choice:row.choice,correctIndex:row.correct_index,correct:row.choice===row.correct_index,awarded:row.awarded,
    explanation:games[locale].find(q=>q.id===row.question_id)?.explanation||""
  }));
}
function quizState(userId:string|null,locale:Locale){
  const {dailyIds,day}=quizDay(locale);
  return {questions:games[locale].map(({correct,explanation,...question})=>question),answers:userId?answerRows(userId,locale):[],points:userId?points(userId):0,dailyIds,day,maxPoints:games[locale].length*10};
}
function quizDay(locale:Locale){const date=new Date(Date.now()+7*60*60*1000),day=date.toISOString().slice(0,10),group=Math.floor(date.getTime()/86400000)%Math.ceil(games[locale].length/3);return {day,dailyIds:games[locale].slice(group*3,group*3+3).map(q=>q.id)}}
function validCards(value:unknown):number[]{
 if(!Array.isArray(value)||![1,3].includes(value.length)||new Set(value).size!==value.length||value.some(id=>!Number.isInteger(id)||!tarotData.some(c=>c.id===id)))fail(400,'INVALID_CARDS','Choose one or three distinct known cards.');
 return value as number[];
}
function tarotHistory(userId:string){return (database().prepare('SELECT id,card_ids,created_at FROM tarot_history WHERE user_id=? ORDER BY created_at DESC,rowid DESC LIMIT 30').all(userId) as {id:string;card_ids:string;created_at:number}[]).map(r=>({id:r.id,ids:JSON.parse(r.card_ids),at:new Date(r.created_at).toISOString()}))}
const consentPurposes=['editorial_updates','collection_updates','events_updates'] as const;
function preferences(userId:string){const rows=database().prepare('SELECT purpose,granted,updated_at FROM consents WHERE user_id=?').all(userId) as {purpose:string;granted:number;updated_at:number}[];return {consents:Object.fromEntries(consentPurposes.map(p=>[p,!!rows.find(r=>r.purpose===p)?.granted])),policyVersion:'2026-11-17'}}
type BookingRow={id:string;service_id:string;preferred_date:string|null;notes:string;status:string;created_at:number};
function bookings(userId:string):Booking[]{
 return (database().prepare("SELECT * FROM bookings WHERE user_id=? ORDER BY created_at DESC").all(userId) as BookingRow[]).map(row=>({
  id:row.id,serviceId:row.service_id,preferredDate:row.preferred_date,notes:row.notes,status:row.status,createdAt:new Date(row.created_at).toISOString()
 }));
}
export async function handleApi(request:Request,path:string[]):Promise<Response>{
 try {
  const url=new URL(request.url),locale=getLocale(url),catalog=catalogs[locale],resource=path.join("/"),method=request.method;
  if(!["GET","HEAD","OPTIONS"].includes(method))assertOrigin(request);
  if(method==="GET"){
   if(resource==='auth/providers')return json({line:lineAvailable(),lineLinked:!!(currentUser(request)&&database().prepare("SELECT 1 FROM identities WHERE provider='line' AND user_id=?").get(currentUser(request)!.id))});
   if(resource==='auth/line/start')return startLine(request,locale);
   if(resource==='auth/line/callback'){try{return await finishLine(request)}catch{return new Response(null,{status:303,headers:{Location:'/my-mujeen/?line=failed','Cache-Control':'no-store','Referrer-Policy':'no-referrer'}})}}
   if(resource==="health"){database().prepare("SELECT 1").get();return json({status:"ok",service:"mujeen-nextjs-backend",schemaVersion:3});}
   if(resource==="catalog")return json(catalog);
   if(resource==="articles"){
    const q=(url.searchParams.get("q")||"").trim().toLowerCase();if(q.length>120)fail(400,"INVALID_INPUT","Search is too long.");
    const category=url.searchParams.get("category"),interest=url.searchParams.get("interest");
    if(interest&&!interests.includes(interest as typeof interests[number]))fail(400,"INVALID_INTEREST","Invalid interest.");
    const all=catalog.articles.filter(a=>(!q||(a.title+" "+a.desc+" "+a.category).toLowerCase().includes(q))&&(!category||a.category===category)&&(!interest||a.tags.includes(interest)));
    const requested=url.searchParams.get("limit")||"50",limit=Number(requested);
    if(!/^\d+$/.test(requested)||!Number.isInteger(limit)||limit<1||limit>100)fail(400,"INVALID_INPUT","Invalid limit.");
    return json({items:all.slice(0,limit),total:all.length});
   }
   if(path[0]==="articles"&&path.length===2){const a=catalog.articles.find(a=>a.id===path[1]);if(!a)fail(404,"NOT_FOUND","Article not found.");return json(a);}
   if(resource==="books")return json({items:catalog.books,libraryUrl:process.env.EBOOK_LIBRARY_URL||null});
   if(resource==="services")return json({items:catalog.services});
   if(resource==="recommendations"){
    const interest=url.searchParams.get("interest")||"health";
    if(!interests.includes(interest as typeof interests[number]))fail(400,"INVALID_INTEREST","Invalid interest.");
    const relevant=catalog.articles.filter(a=>a.tags.includes(interest));
    return json({interest,items:[...relevant,...catalog.articles.filter(a=>!relevant.includes(a))].slice(0,3),method:"editorial-tags"});
   }
   if(resource==="auth/me")return json({user:currentUser(request)});
   if(resource==='tarot/history')return json({items:tarotHistory(requireUser(request).id)});
   if(resource==='preferences')return json(preferences(requireUser(request).id));
   if(resource==='tarot/reading'){
    const user=requireUser(request);rateLimit('tarot-reading:'+user.id,120,15*60*1000);
    const raw=url.searchParams.get('cards')||'';if(!/^\d{1,2}(?:,\d{1,2}){0,2}$/.test(raw))fail(400,'INVALID_CARDS','Choose one or three cards.');
    const ids=raw.split(',').map(Number);if(![1,3].includes(ids.length)||new Set(ids).size!==ids.length||ids.some(id=>!tarotData.some(c=>c.id===id)))fail(400,'INVALID_CARDS','Choose one or three distinct known cards.');
    return json({cards:ids.map(id=>{const c=tarotData.find(c=>c.id===id)!;return {id:c.id,reading:c.reading,meaning:c.meaning}})});
   }
   if(resource==="quiz")return json(quizState(currentUser(request)?.id||null,locale));
   if(resource==="bookmarks"){
    const user=requireUser(request),rows=database().prepare("SELECT article_id FROM bookmarks WHERE user_id=? ORDER BY created_at DESC").all(user.id) as {article_id:string}[];
    return json({ids:rows.map(row=>row.article_id),items:rows.map(row=>catalog.articles.find(a=>a.id===row.article_id)).filter(Boolean)});
   }
   if(resource==="points"){const user=requireUser(request);return json({points:points(user.id),redeemable:false});}
   if(resource==="bookings")return json({items:bookings(requireUser(request).id)});
   fail(404,"NOT_FOUND","Endpoint not found.");
  }
  if(method==="POST"&&resource==="auth/logout"){revokeSession(request);return json({ok:true},200,{"Set-Cookie":sessionCookie("",0)});}
  if(method==="POST"&&(resource==="auth/register"||resource==="auth/login")){
   const body=await readJson(request);
   const result=resource==="auth/register"?await register(body,locale):await login(body);
   return json({user:result.user},resource==="auth/register"?201:200,{"Set-Cookie":result.cookie});
  }
  const user=requireUser(request);
  if(resource==='tarot/history'&&method==='POST'){
   rateLimit('tarot-save:'+user.id,120,60*60*1000);
   const body=await readJson(request),ids=validCards(body.ids),key=stringField(request.headers.get('idempotency-key'),'idempotency key',16,100);
   if(!/^[a-zA-Z0-9_-]+$/.test(key))fail(400,'INVALID_INPUT','Invalid idempotency key.');
   const created=transaction(db=>{const old=db.prepare('SELECT card_ids FROM tarot_history WHERE user_id=? AND idempotency_key=?').get(user.id,key) as {card_ids:string}|undefined;
    if(old){if(old.card_ids!==JSON.stringify(ids))fail(409,'IDEMPOTENCY_CONFLICT','This request key was already used.');return false}
    db.prepare('INSERT INTO tarot_history(id,user_id,card_ids,created_at,idempotency_key) VALUES(?,?,?,?,?)').run(randomUUID(),user.id,JSON.stringify(ids),Date.now(),key);
    db.prepare('DELETE FROM tarot_history WHERE user_id=? AND id NOT IN (SELECT id FROM tarot_history WHERE user_id=? ORDER BY created_at DESC,rowid DESC LIMIT 30)').run(user.id,user.id);return true;
   });return json({items:tarotHistory(user.id)},created?201:200);
  }
  if(resource==='tarot/history'&&method==='DELETE'){database().prepare('DELETE FROM tarot_history WHERE user_id=?').run(user.id);return json({items:[]});}
  if(resource==='preferences'&&method==='PATCH'){
   const body=await readJson(request),value=body.consents;
   if(!value||typeof value!=='object'||Array.isArray(value)||Object.keys(value).some(k=>!consentPurposes.includes(k as typeof consentPurposes[number]))||Object.values(value).some(v=>typeof v!=='boolean'))fail(400,'INVALID_INPUT','Consent values must be explicit booleans.');
   transaction(db=>{for(const [purpose,granted]of Object.entries(value))db.prepare('INSERT INTO consents(user_id,purpose,granted,policy_version,updated_at) VALUES(?,?,?,?,?) ON CONFLICT(user_id,purpose) DO UPDATE SET granted=excluded.granted,policy_version=excluded.policy_version,updated_at=excluded.updated_at').run(user.id,purpose,granted?1:0,'2026-11-17',Date.now())});return json(preferences(user.id));
  }
  if(resource==="profile"&&method==="PATCH"){
   const body=await readJson(request),name=body.name===undefined?user.name:stringField(body.name,"name",1,80);
   const selected=body.interests===undefined?user.interests:body.interests;
   if(!Array.isArray(selected)||selected.length>4||!selected.every(i=>typeof i==="string"&&interests.includes(i as typeof interests[number])))fail(400,"INVALID_INPUT","Invalid interests.");
   database().prepare("UPDATE users SET name=?, interests=? WHERE id=?").run(name,JSON.stringify([...new Set(selected)]),user.id);
   return json({user:currentUser(request)});
  }
  if(path[0]==="bookmarks"&&path.length===2&&["PUT","DELETE"].includes(method)){
   const article=catalog.articles.find(a=>a.id===path[1]);if(!article)fail(404,"NOT_FOUND","Article not found.");
   if(method==="PUT")database().prepare("INSERT OR IGNORE INTO bookmarks(user_id,article_id,created_at) VALUES(?,?,?)").run(user.id,article.id,Date.now());
   else database().prepare("DELETE FROM bookmarks WHERE user_id=? AND article_id=?").run(user.id,article.id);
   return json({saved:method==="PUT",articleId:article.id});
  }
  if(resource==="quiz/answers"&&method==="POST"){
   const body=await readJson(request),id=stringField(body.questionId,"questionId",1,60),question=games[locale].find(q=>q.id===id);
   if(!question)fail(404,"NOT_FOUND","Question not found.");
   if(!Number.isInteger(body.choice)||Number(body.choice)<0||Number(body.choice)>=question.choices.length)fail(400,"INVALID_INPUT","Invalid answer choice.");
   if(!quizDay(locale).dailyIds.includes(id)&&!database().prepare('SELECT 1 FROM quiz_answers WHERE user_id=? AND question_id=?').get(user.id,id))fail(409,'QUESTION_NOT_TODAY','This question is available for practice. Return for its daily set.');
   const choice=Number(body.choice);
   transaction(db=>{
    if(db.prepare("SELECT 1 FROM quiz_answers WHERE user_id=? AND question_id=?").get(user.id,id))return;
    const award=choice===question.correct?10:0,now=Date.now();
    db.prepare("INSERT INTO quiz_answers(user_id,question_id,choice,correct_index,awarded,created_at) VALUES(?,?,?,?,?,?)").run(user.id,id,choice,question.correct,award,now);
    db.prepare("INSERT INTO points_ledger(id,user_id,reference,points,created_at) VALUES(?,?,?,?,?)").run(randomUUID(),user.id,"quiz:"+id,award,now);
   });
   return json(quizState(user.id,locale));
  }
  if(resource==="bookings"&&method==="POST"){
   rateLimit("bookings:"+user.id,20,60*60*1000);
   const body=await readJson(request),serviceId=stringField(body.serviceId,"serviceId",1,60);
   if(!catalog.services.some(s=>s.id===serviceId))fail(400,"INVALID_SERVICE","Unknown service.");
   const notes=body.notes===undefined?"":stringField(body.notes,"notes",0,1200);
   const preferred=body.preferredDate===undefined||body.preferredDate===""?null:stringField(body.preferredDate,"preferredDate",10,10);
   if(preferred&&(!/^\d{4}-\d{2}-\d{2}$/.test(preferred)||!Number.isFinite(Date.parse(preferred))||new Date(preferred).toISOString().slice(0,10)!==preferred))fail(400,"INVALID_DATE","Invalid preferred date.");
   const key=stringField(request.headers.get("idempotency-key"),"idempotency key",16,100);
   if(!/^[a-zA-Z0-9_-]+$/.test(key))fail(400,"INVALID_INPUT","Invalid idempotency key.");
   const created=transaction(db=>{
    const old=db.prepare("SELECT * FROM bookings WHERE user_id=? AND idempotency_key=?").get(user.id,key) as BookingRow|undefined;
    if(old){if(old.service_id!==serviceId||old.notes!==notes||old.preferred_date!==preferred)fail(409,"IDEMPOTENCY_CONFLICT","This request key was already used.");return false;}
    db.prepare("INSERT INTO bookings(id,user_id,service_id,preferred_date,notes,idempotency_key,created_at) VALUES(?,?,?,?,?,?,?)").run(randomUUID(),user.id,serviceId,preferred,notes,key,Date.now());return true;
   });
   return json({items:bookings(user.id)},created?201:200);
  }
  fail(405,"METHOD_NOT_ALLOWED","This endpoint does not support this method.");
 }catch(error){return errorResponse(error);}
}
