import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createRequire} from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..'),dir=fs.mkdtempSync(path.join(os.tmpdir(),'mujeen-next-integration-'));
const frontend='http://127.0.0.1:3210',backend='http://127.0.0.1:3101',children=[],logs=[];
const environment={...process.env,NODE_ENV:'production',NEXT_TELEMETRY_DISABLED:'1',APP_ORIGIN:frontend,SITE_INDEXABLE:'true',SITE_URL:frontend,REGISTRATION_ENABLED:'true',COOKIE_SECURE:'false',DATABASE_PATH:path.join(dir,'integration.sqlite')};
function start(app,port){const cwd=path.join(root,'apps',app),require=createRequire(path.join(cwd,'package.json'));const child=spawn(process.execPath,[require.resolve('next/dist/bin/next'),'start','--hostname','127.0.0.1','--port',String(port)],{cwd,env:environment,windowsHide:true,stdio:['ignore','pipe','pipe']});children.push(child);for(const stream of [child.stdout,child.stderr])stream.on('data',d=>logs.push(app+': '+d));return child;}
async function ready(url){for(let i=0;i<120;i++){try{const r=await fetch(url);if(r.ok)return;}catch{}if(children.some(c=>c.exitCode!==null))throw Error('Server exited during startup');await new Promise(r=>setTimeout(r,250));}throw Error('Server did not start');}
async function api(endpoint,options={}){const r=await fetch(frontend+'/api/v1/'+endpoint,{...options,headers:{Origin:frontend,...(options.body?{'Content-Type':'application/json'}:{}),...options.headers}});return {r,data:await r.json()};}
try{
 start('backend',3101);start('frontend',3210);
 await Promise.all([ready(backend+'/api/v1/health'),ready(frontend+'/?look=jade')]);
 const pages=JSON.parse(fs.readFileSync(path.join(root,'packages/content/pages.json')));
 const routes=Object.keys(pages);let checked=0;
 for(let i=0;i<routes.length;i+=6)await Promise.all(routes.slice(i,i+6).map(async route=>{
  const r=await fetch(frontend+'/'+route+'?look=jade');assert.equal(r.status,200,route);
  const html=await r.text();assert.match(html,/<html[^>]+data-look="paper"/,route);
  const language=route.startsWith('en/')?'en':route.startsWith('zh/')?'zh-Hant':'th';assert.ok(html.includes('lang="'+language+'"'),route);
  assert.equal((html.match(/<h1(?:\s|>)/g)||[]).length,1,route+' h1');
  checked++;
 }));
 for(const look of ['classic','paper','jade']){const html=await (await fetch(frontend+'/world/?look='+look)).text();assert.ok(html.includes('data-look="paper"'));}
 assert.equal((await fetch(frontend+'/not-a-real-page')).status,404);
 const sitemap=await fetch(frontend+'/sitemap.xml');assert.equal(sitemap.status,200);
 const xml=await sitemap.text();assert.ok(xml.includes(frontend+'/zh/tarot/card/17/'));assert.ok(xml.includes('hreflang="zh-Hant"'));
 assert.doesNotMatch(xml,/<loc>[^<]*\/(my-mujeen|saved|passport|lottery|compare)\//);
 const robots=await (await fetch(frontend+'/robots.txt')).text();assert.ok(robots.includes('Sitemap: '+frontend+'/sitemap.xml'));
 const privateHtml=await (await fetch(frontend+'/my-mujeen/')).text();assert.match(privateHtml,/<meta name="robots" content="noindex, follow"/);
 const health=await api('health');assert.equal(health.r.status,200);
 const register=await api('auth/register?locale=en',{method:'POST',body:JSON.stringify({name:'HTTP Test Reader',email:'http-test@example.invalid',password:'HTTP-test-password-1234'})});
 assert.equal(register.r.status,201);const cookie=register.r.headers.get('set-cookie').split(';')[0];
 const saved=await api('bookmarks/lotus-and-calm',{method:'PUT',headers:{Cookie:cookie}});assert.equal(saved.r.status,200);
 assert.deepEqual((await api('bookmarks',{headers:{Cookie:cookie}})).data.ids,['lotus-and-calm']);
 const quiz=(await api('quiz')).data,bank=JSON.parse(fs.readFileSync(path.join(root,'packages/content/game-answers.json'))).th,q=bank.find(q=>q.id===quiz.dailyIds[0]);
 const answer=await api('quiz/answers',{method:'POST',headers:{Cookie:cookie},body:JSON.stringify({questionId:q.id,choice:q.correct})});assert.equal(answer.data.points,10);
 const request=await api('bookings',{method:'POST',headers:{Cookie:cookie,'Idempotency-Key':'http-booking-check-001'},body:JSON.stringify({serviceId:'workshop',notes:'Integration test'})});assert.equal(request.r.status,201);
 assert.equal((await api('profile',{method:'PATCH',headers:{Cookie:cookie,Origin:'https://untrusted.example'},body:JSON.stringify({name:'bad'})})).r.status,403);
 for(const asset of ['/assets/sanctuary-paper-v6.png','/assets/tarot-v18/front-17.webp','/assets/greetings-v18/mazu.webp'])assert.equal((await fetch(frontend+asset)).status,200);
 console.log('PASS: '+checked+' rendered routes, 3 locales, selected pink design, images, HTTP API proxy, session cookies, bookmarks, server points, booking requests and cross-origin protection.');
}catch(error){console.error(logs.slice(-12).join('\n'));throw error;}
finally{
 await Promise.all(children.map(child=>new Promise(resolve=>{if(child.exitCode!==null)return resolve();child.once('exit',resolve);child.kill('SIGTERM');})));
 for(const name of ['integration.sqlite','integration.sqlite-wal','integration.sqlite-shm'])fs.rmSync(path.join(dir,name),{force:true});
 fs.rmdirSync(dir);
}
