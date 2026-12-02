import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const directory=fs.mkdtempSync(path.join(os.tmpdir(),'mujeen-backend-test-'));
process.env.DATABASE_PATH=path.join(directory,'test.sqlite');
process.env.APP_ORIGIN='http://127.0.0.1:3000';
process.env.REGISTRATION_ENABLED='true';
process.env.COOKIE_SECURE='false';
const {handleApi}=await import('../apps/backend/src/server/api.ts');
const {database,closeDatabase}=await import('../apps/backend/src/server/db.ts');
const origin=process.env.APP_ORIGIN;
const call=async(endpoint,{method='GET',body,cookie,headers={},raw}={})=>{
 const request=new Request(origin+'/api/v1/'+endpoint,{method,headers:{...(method!=='GET'?{Origin:origin}:{}),...(cookie?{Cookie:cookie}:{}),...(body!==undefined||raw!==undefined?{'Content-Type':'application/json'}:{}),...headers},body:raw??(body!==undefined?JSON.stringify(body):undefined)});
 const response=await handleApi(request,endpoint.split('?')[0].split('/'));
 return {response,status:response.status,data:await response.json(),cookie:response.headers.get('set-cookie')?.split(';')[0]};
};
test('MUJEEN backend authorization, persistence and scoring',async t=>{
 let cookie,userId;
 await t.test('catalogs preserve all three languages and six free books',async()=>{
  for(const locale of ['th','en','zh']){const r=await call('catalog?locale='+locale);assert.equal(r.status,200);assert.ok(r.data.articles.length>=95);assert.equal(r.data.books.length,6);assert.equal(r.data.services.length,3);assert.ok(r.data.books.every(b=>b.access==='free'&&!b.downloadAvailable));}
  assert.equal((await call('articles?locale=no')).status,400);
  assert.equal((await call('recommendations?interest=unknown')).status,400);
  assert.equal((await call('articles?limit=-1')).status,400);
 });
 await t.test('unauthenticated access and cross-origin writes are rejected',async()=>{
  assert.equal((await call('bookmarks')).status,401);
  assert.equal((await call('tarot/reading?cards=17')).status,401);
  assert.equal((await call('quiz/answers',{method:'POST',body:{questionId:'lotus',choice:0}})).status,401);
  assert.equal((await call('auth/register',{method:'POST',body:{},headers:{Origin:'https://untrusted.example'}})).status,403);
  assert.equal((await call('auth/register',{method:'POST',raw:'{'})).status,400);
  assert.equal((await call('auth/register',{method:'POST',raw:'x'.repeat(9000)})).status,413);
 });
 await t.test('registration creates a hashed-password account and HttpOnly session',async()=>{
  const r=await call('auth/register',{method:'POST',body:{name:'Integration Reader',email:'reader@example.invalid',password:'Test-only-password-12345'}});
  assert.equal(r.status,201);assert.ok(r.cookie);cookie=r.cookie;userId=r.data.user.id;
  assert.match(r.response.headers.get('set-cookie'),/HttpOnly; SameSite=Lax/);
  assert.equal(r.data.user.password_hash,undefined);
  const row=database().prepare('SELECT password_hash FROM users WHERE id=?').get(userId);
  assert.match(row.password_hash,/^scrypt\$/);assert.ok(!row.password_hash.includes('Test-only-password'));
  assert.equal((await call('auth/me',{cookie})).data.user.id,userId);
 });
 await t.test('tarot interpretations are server-protected and validate the spread',async()=>{
  const r=await call('tarot/reading?deck=oracle52-v1&topic=work&cards=0,17,28,39,51',{cookie});assert.equal(r.status,200);assert.deepEqual(r.data.cards.map(c=>c.id),[0,17,28,39,51]);assert.ok(r.data.cards.every(c=>c.reading.length===3&&c.meaning.length===3&&c.caution.length===3&&c.context[0].includes('งาน')));
  for(const cards of ['1,2','1,1,1','52','-1','abc'])assert.equal((await call('tarot/reading?deck=oracle52-v1&cards='+cards,{cookie})).status,400);
  assert.equal((await call('tarot/reading?cards=17',{cookie})).status,400);
  assert.equal((await call('tarot/reading?deck=oracle52-v1&topic=unknown&cards=51',{cookie})).status,400);
 });
 await t.test('bookmarks are idempotent and persist after reopening the database',async()=>{
  assert.equal((await call('bookmarks/lotus-and-calm',{method:'PUT',cookie})).status,200);
  await call('bookmarks/lotus-and-calm',{method:'PUT',cookie});
  assert.equal((await call('bookmarks',{cookie})).data.ids.length,1);
  closeDatabase();
  assert.deepEqual((await call('bookmarks',{cookie})).data.ids,['lotus-and-calm']);
  assert.equal((await call('bookmarks/nonexistent',{method:'PUT',cookie})).status,404);
 });
 await t.test('saved tarot is private, durable, idempotent and bounded to 30 readings',async()=>{
  assert.equal((await call('tarot/history')).status,401);
  const send=(ids,key)=>call('tarot/history',{method:'POST',cookie,body:{ids,deckVersion:'oracle52-v1',topic:'work'},headers:{'Idempotency-Key':key}});
  assert.equal((await send([17],'reading-test-00000001')).status,201);
  assert.equal((await send([17],'reading-test-00000001')).status,200);
  assert.equal((await send([18],'reading-test-00000001')).status,409);
  assert.equal((await send([1,1,1],'reading-test-invalid1')).status,400);
  assert.equal((await send([0,17,28,39,51],'reading-test-five-0001')).status,201);
  assert.equal((await call('tarot/history',{cookie})).data.items[0].topic,'work');
  // Old IDs are retained but never reinterpreted, pruned or cleared as new cards.
  database().prepare('INSERT INTO tarot_history(id,user_id,card_ids,created_at,idempotency_key) VALUES(?,?,?,?,?)').run('legacy-reading',userId,'[17]',Date.now(),'legacy-reading-key');
  assert.ok(!(await call('tarot/history',{cookie})).data.items.some(r=>r.id==='legacy-reading'));
  await send([17],'reading-test-restore-01');
  closeDatabase();assert.deepEqual((await call('tarot/history',{cookie})).data.items[0].ids,[17]);
  for(let n=0;n<31;n++)await send([n%22],'reading-test-extra-'+String(n).padStart(4,'0'));
  const history=(await call('tarot/history',{cookie})).data.items;assert.equal(history.length,30);assert.deepEqual(history[0].ids,[8]);
  assert.ok(history.every(r=>r.deckVersion==='oracle52-v1'));
  assert.ok(database().prepare('SELECT id FROM tarot_history WHERE id=?').get('legacy-reading'));
  assert.equal((await call('tarot/history',{method:'DELETE',cookie,headers:{Origin:'https://untrusted.example'}})).status,403);
 });
 await t.test('marketing choices start off, require booleans, and can be withdrawn',async()=>{
  assert.deepEqual((await call('preferences',{cookie})).data.consents,{editorial_updates:false,collection_updates:false,events_updates:false});
  assert.equal((await call('preferences',{method:'PATCH',cookie,body:{consents:{editorial_updates:'yes'}}})).status,400);
  assert.equal((await call('preferences',{method:'PATCH',cookie,body:{consents:{invented:true}}})).status,400);
  const enabled=await call('preferences',{method:'PATCH',cookie,body:{consents:{editorial_updates:true}}});assert.equal(enabled.data.consents.editorial_updates,true);assert.equal(enabled.data.consents.collection_updates,false);
  closeDatabase();assert.equal((await call('preferences',{cookie})).data.consents.editorial_updates,true);
  assert.equal((await call('preferences',{method:'PATCH',cookie,body:{consents:{editorial_updates:false}}})).data.consents.editorial_updates,false);
 });
 await t.test('answers are hidden until submitted and points cannot be replayed',async()=>{
  const before=await call('quiz',{cookie});
  assert.ok(before.data.questions.every(q=>!Object.hasOwn(q,'correct')&&!Object.hasOwn(q,'explanation')));
  const bank=JSON.parse(fs.readFileSync(new URL('../packages/content/game-answers.json',import.meta.url))).th,today=before.data.dailyIds.map(id=>bank.find(q=>q.id===id)),q=today[0];
  assert.equal((await call('quiz/answers',{method:'POST',cookie,body:{questionId:q.id,choice:-1}})).status,400);
  const first=await call('quiz/answers',{method:'POST',cookie,body:{questionId:q.id,choice:q.correct}});
  assert.equal(first.data.points,10);
  const repeated=await Promise.all(Array.from({length:5},()=>call('quiz/answers',{method:'POST',cookie,body:{questionId:q.id,choice:(q.correct+1)%q.choices.length}})));
  assert.ok(repeated.every(r=>r.data.points===10&&r.data.answers.find(a=>a.questionId===q.id).choice===q.correct));
  for(const q of today.slice(1))await call('quiz/answers',{method:'POST',cookie,body:{questionId:q.id,choice:q.correct}});
  const other=bank.find(q=>!before.data.dailyIds.includes(q.id));assert.equal((await call('quiz/answers',{method:'POST',cookie,body:{questionId:other.id,choice:other.correct}})).status,409);
  const state=await call('points',{cookie});assert.equal(state.data.points,30);assert.equal(state.data.redeemable,false);
  assert.equal(database().prepare('SELECT COUNT(*) AS n FROM points_ledger WHERE user_id=?').get(userId).n,3);
 });
 await t.test('booking requests use idempotency and remain unconfirmed',async()=>{
  const input={serviceId:'consultation',notes:"Literal text '); DROP TABLE users; --",preferredDate:'2027-02-15'};
  const options={method:'POST',cookie,body:input,headers:{'Idempotency-Key':'integration-booking-0001'}};
  const first=await call('bookings',options),repeat=await call('bookings',options);
  assert.equal(first.status,201);assert.equal(repeat.status,200);assert.equal(repeat.data.items.length,1);assert.equal(repeat.data.items[0].status,'requested');
  assert.equal((await call('bookings',{...options,body:{...input,notes:'changed'}})).status,409);
  assert.equal((await call('bookings',{...options,headers:{'Idempotency-Key':'integration-booking-0002'},body:{...input,preferredDate:'2027-02-31'}})).status,400);
  assert.ok(database().prepare('SELECT id FROM users WHERE id=?').get(userId));
 });
 await t.test('data belongs to its account and logout revokes the session',async()=>{
  const second=await call('auth/register',{method:'POST',body:{name:'Another Reader',email:'another@example.invalid',password:'Another-test-password-123'}});
  assert.deepEqual((await call('bookmarks',{cookie:second.cookie})).data.ids,[]);
  assert.equal((await call('points',{cookie:second.cookie})).data.points,0);
  assert.deepEqual((await call('bookings',{cookie:second.cookie})).data.items,[]);
  assert.deepEqual((await call('tarot/history',{cookie:second.cookie})).data.items,[]);
  assert.deepEqual((await call('preferences',{cookie:second.cookie})).data.consents,{editorial_updates:false,collection_updates:false,events_updates:false});
  assert.equal((await call('tarot/history',{method:'DELETE',cookie:second.cookie})).status,200);
  assert.equal((await call('tarot/history',{cookie})).data.items.length,30);
  await call('auth/logout',{method:'POST',cookie});
  assert.equal((await call('bookmarks',{cookie})).status,401);
  const login=await call('auth/login',{method:'POST',body:{email:'reader@example.invalid',password:'Test-only-password-12345'}});
  assert.equal(login.status,200);assert.equal((await call('points',{cookie:login.cookie})).data.points,30);
 });
 closeDatabase();
 // This directory was created by this test; remove only the database files it owns.
 for(const name of ['test.sqlite','test.sqlite-wal','test.sqlite-shm'])fs.rmSync(path.join(directory,name),{force:true});
 fs.rmdirSync(directory);
});
