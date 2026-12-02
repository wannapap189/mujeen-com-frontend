import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
process.env.DATABASE_PATH=':memory:';
process.env.APP_ORIGIN='http://127.0.0.1:8138';
process.env.MAIL_DELIVERY='local';
process.env.REGISTRATION_ENABLED='true';
const directory=path.resolve('test-results/recovery-'+Date.now());
process.env.MAIL_OUTBOX_PATH=directory;
const {handleApi}=await import('../apps/backend/src/server/api.ts');
const {database,closeDatabase}=await import('../apps/backend/src/server/db.ts');
const {taskReturnTo}=await import('../packages/content/journeys.ts');
const {bookPlatformUrl}=await import('../apps/backend/src/server/books.ts');
const origin=process.env.APP_ORIGIN;
async function call(endpoint,{method='GET',body,cookie,headers={}}={}){
 const r=await handleApi(new Request(origin+'/api/v1/'+endpoint,{method,headers:{Origin:origin,...(body?{'Content-Type':'application/json'}:{}),...(cookie?{Cookie:cookie}:{}),...headers},body:body?JSON.stringify(body):undefined}),endpoint.split('?')[0].split('/'));
 return {status:r.status,data:await r.json(),cookie:r.headers.get('set-cookie')?.split(';')[0]};
}
test('booking continuity only permits known local tasks',()=>{
 for(const value of ['/tarot/','/en/services/temple-visit/?look=paper#request','/zh/services/workshop/'])assert.equal(taskReturnTo(value),value);
 for(const value of ['https://bad.example','//bad.example','/\\bad.example','/services/../admin/','/services/workshop/?returnTo=https://bad.example','/api/v1/auth/logout','/my-mujeen/'])assert.equal(taskReturnTo(value),null);
});
test('book links reject dangerous protocols',()=>{
 for(const value of ['javascript:alert(1)','data:text/html,hi','http://public.example']){process.env.EBOOK_LIBRARY_URL=value;assert.equal(bookPlatformUrl(),null);}
 process.env.EBOOK_LIBRARY_URL='https://books.example/brand/mujeen';assert.equal(bookPlatformUrl(),process.env.EBOOK_LIBRARY_URL);delete process.env.EBOOK_LIBRARY_URL;
});
test('booking ownership and password recovery end to end',async t=>{
 try{
  const identity={email:'journey@example.invalid',name:'Local test',password:'Original-test-password-123'};
  const a=await call('auth/register',{method:'POST',body:identity}),b=await call('auth/register',{method:'POST',body:{...identity,email:'other@example.invalid'}});
  assert.equal(a.status,201);const cookie=a.cookie;
  await t.test('booking rejects past dates and returns stable reference; only owner may cancel',async()=>{
   const options={method:'POST',cookie,headers:{'Idempotency-Key':'journey-booking-test-001'},body:{serviceId:'workshop',preferredDate:'2000-01-01',notes:'Local test only'}};
   assert.equal((await call('bookings',options)).status,400);options.body.preferredDate='2099-12-31';
   const first=await call('bookings',options),second=await call('bookings',options);assert.equal(first.status,201);assert.equal(second.status,200);assert.equal(first.data.bookingId,second.data.bookingId);
   const route='bookings/'+first.data.bookingId;
   assert.equal((await call(route,{method:'DELETE',cookie:b.cookie})).status,404);
   assert.equal((await call(route,{method:'DELETE'})).status,401);
   const cancelled=await call(route,{method:'DELETE',cookie});assert.equal(cancelled.data.items[0].status,'cancelled');
   assert.equal((await call(route,{method:'DELETE',cookie})).status,200);
  });
  await t.test('reset requests conceal account existence and never expose tokens in HTTP',async()=>{
   const found=await call('auth/forgot-password',{method:'POST',body:{email:identity.email}}),missing=await call('auth/forgot-password',{method:'POST',body:{email:'absent@example.invalid'}});
   assert.equal(found.status,200);assert.deepEqual(found.data,missing.data);assert.deepEqual(found.data,{ok:true,delivery:'local'});
   assert.equal(fs.readdirSync(directory).length,1);
  });
  await t.test('single-use reset changes credentials and revokes existing sessions',async()=>{
   const message=JSON.parse(fs.readFileSync(path.join(directory,fs.readdirSync(directory)[0]))),token=new URLSearchParams(new URL(message.resetUrl).hash.slice(1)).get('token');
   assert.ok(token);assert.equal(new URL(message.resetUrl).searchParams.has('token'),false);
   const body={token,password:'Replacement-test-password-456'};
   assert.equal((await call('auth/reset-password',{method:'POST',body,headers:{Origin:'https://bad.example'}})).status,403);
   assert.equal((await call('auth/reset-password',{method:'POST',body})).status,200);
   assert.equal((await call('auth/reset-password',{method:'POST',body})).status,400);
   assert.equal((await call('auth/me',{cookie})).data.user,null);
   assert.equal((await call('auth/login',{method:'POST',body:identity})).status,401);
   assert.equal((await call('auth/login',{method:'POST',body:{...identity,password:body.password}})).status,200);
  });
  await t.test('expired reset and non-loopback local delivery are rejected',async()=>{
   await call('auth/forgot-password',{method:'POST',body:{email:identity.email}});
   database().prepare('UPDATE password_resets SET expires_at=0').run();
   const messages=fs.readdirSync(directory).map(f=>JSON.parse(fs.readFileSync(path.join(directory,f))));
   for(const message of messages){const token=new URLSearchParams(new URL(message.resetUrl).hash.slice(1)).get('token');assert.equal((await call('auth/reset-password',{method:'POST',body:{token,password:'Another-valid-password-789'}})).status,400);}
   process.env.APP_ORIGIN='https://www.mujeen.example';assert.equal((await call('auth/recovery')).data.mode,'unavailable');process.env.APP_ORIGIN=origin;
  });
 }finally{closeDatabase();if(fs.existsSync(directory)){for(const file of fs.readdirSync(directory))fs.unlinkSync(path.join(directory,file));fs.rmdirSync(directory);}}
});
