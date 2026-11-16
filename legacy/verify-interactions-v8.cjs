// DOM-level interaction checks. These do not replace visual browser QA.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {test}=require('node:test');
const {JSDOM,VirtualConsole}=require('./.sites-local/qa/node_modules/jsdom');
async function page(route,seed={},denyStorage=false){
 const errors=[],vc=new VirtualConsole();vc.on('jsdomError',e=>errors.push(e.message));
 const dom=new JSDOM(fs.readFileSync('dist/'+route+'index.html','utf8'),{url:'https://preview.test/'+route,runScripts:'outside-only',pretendToBeVisual:true,virtualConsole:vc});const w=dom.window;
 w.matchMedia=()=>({matches:true,addEventListener(){},removeEventListener(){}});w.Element.prototype.scrollIntoView=function(){};
 Object.defineProperty(w.navigator,'clipboard',{value:{writeText:async text=>{w.copiedText=text}}});
 w.fetch=async url=>{const u=new URL(url,w.location.href);assert.equal(u.origin,w.location.origin);const f=path.join('dist',u.pathname);if(!fs.existsSync(f))return {ok:false,status:404};const text=fs.readFileSync(f,'utf8');return {ok:true,status:200,json:async()=>JSON.parse(text),text:async()=>text}};
 for(const [key,value]of Object.entries(seed))w.localStorage.setItem(key,JSON.stringify(value));
 if(denyStorage)Object.defineProperty(w,'localStorage',{get(){throw new Error('storage disabled')}});
 for(const script of [...w.document.querySelectorAll('script[src]')])w.eval(fs.readFileSync(path.join('dist',new URL(script.getAttribute('src'),w.location.href).pathname),'utf8'));
 await tick();return {dom,w,doc:w.document,errors};
}
const tick=()=>new Promise(r=>setTimeout(r,15));
const submit=(w,form)=>form.dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));
test('Enquiry form hides irrelevant fields, retains user text safely, and copies without sending',async()=>{
 const {dom,w,doc,errors}=await page('services/consultation/');try{const form=doc.querySelector('[data-enquiry]');assert.equal(form.elements.number.disabled,true);form.elements.message.value='<img src=x onerror=alert(1)> สอบถาม';submit(w,form);assert.equal(doc.querySelector('[data-enquiry-output]').hidden,false);assert.ok(doc.querySelector('[data-enquiry-text]').value.includes('<img src=x'));assert.equal(doc.querySelector('[data-enquiry-output] img'),null);doc.querySelector('[data-copy-enquiry]').click();await tick();assert.equal(w.copiedText,doc.querySelector('[data-enquiry-text]').value);form.elements.service.value='3';form.elements.service.dispatchEvent(new w.Event('change'));assert.equal(form.elements.number.disabled,false);assert.equal(form.elements.date.disabled,true);form.elements.number.value='0008';submit(w,form);assert.ok(doc.querySelector('[data-enquiry-text]').value.includes('0008'));assert.deepEqual(errors,[])}finally{dom.window.close()}
});
test('CSV import, frequencies, leading zeros and forecast validation work together',async()=>{
 const {dom,w,doc,errors}=await page('lottery/');try{const form=doc.querySelector('#lottery-form');form.elements.date.value='2026-01-01';form.elements.first.value='000001';form.elements.last2.value='02';form.elements.front3.value='003;003';submit(w,form);assert.equal(JSON.parse(w.localStorage.getItem('mujeen-lottery-v1'))[0].first,'000001');const select=doc.querySelector('.v8-toolbar select[name=field]');select.value='front3';select.dispatchEvent(new w.Event('change'));assert.ok(doc.querySelector('#frequency-body').textContent.includes('0032'));const forecast=doc.querySelector('#forecast-form');forecast.elements.date.value='2099-01-01';forecast.elements.field.value='last2';forecast.elements.number.value='03';submit(w,forecast);assert.equal(JSON.parse(w.localStorage.getItem('mujeen-forecasts-v1'))[0].number,'03');forecast.elements.date.value='2020-01-01';submit(w,forecast);assert.equal(JSON.parse(w.localStorage.getItem('mujeen-forecasts-v1')).length,1);assert.deepEqual(errors,[])}finally{dom.window.close()}
});
test('Daily reflections save history and search links to actual article routes',async()=>{
 const {dom,w,doc,errors}=await page('temple/');try{const before=doc.querySelector('#daily-reflection').textContent;doc.querySelector('#daily-next').click();assert.notEqual(doc.querySelector('#daily-reflection').textContent,before);doc.querySelector('#daily-save').click();assert.equal(doc.querySelectorAll('#daily-history article').length,1);const form=doc.querySelector('#temple-search');form.elements.q.value='กวนอู';submit(w,form);await tick();assert.ok(doc.querySelector('#temple-search-results a').href.includes('/articles/guanyu-and-integrity/'));assert.deepEqual(errors,[])}finally{dom.window.close()}
});
test('Daily quest records a first answer once; practice can repeat without changing points',async()=>{
 for(const locale of ['','en/','zh/']){const {dom,w,doc,errors}=await page(locale+'rewards/');try{
  const questions=JSON.parse(doc.querySelector('#knowledge-game-data').textContent),q=questions.find(q=>q.question===doc.querySelector('#game-question').textContent);assert.equal(questions.length,30);assert.ok(q);
  doc.querySelectorAll('.game-choice')[q.correct].click();await tick();assert.equal(doc.querySelector('[data-learning-points]').textContent,'10 / 300');doc.querySelectorAll('.game-choice')[q.correct].click();assert.equal(doc.querySelector('[data-learning-points]').textContent,'10 / 300');assert.ok(doc.querySelector('[data-learning-history]').textContent.includes('+10'));
  const saved=JSON.parse(w.localStorage.getItem('mujeen-culture-quest-v19'));assert.equal(Object.keys(saved).length,1);
  doc.querySelector('#quest-practice').click();doc.querySelectorAll('.game-choice')[questions[0].correct].click();await tick();assert.equal(doc.querySelector('[data-learning-points]').textContent,'10 / 300');
  doc.querySelector('#quest-practice').click();assert.equal(doc.querySelector('.game-choice').disabled,false);assert.deepEqual(JSON.parse(w.localStorage.getItem('mujeen-culture-quest-v19')),saved);
  doc.querySelector('#quest-daily').click();assert.equal(doc.querySelector('#quest-daily').getAttribute('aria-pressed'),'true');assert.deepEqual(errors,[])
 }finally{dom.window.close()}}
});
test('Passport checks do not open unsafe links or assert authentication',async()=>{
 const {dom,w,doc,errors}=await page('passport/');try{const form=doc.querySelector('#passport-form');form.elements.url.value='https://evil.test/';submit(w,form);assert.equal(doc.querySelector('#passport-open').hidden,true);form.elements.url.value='https://www.mujeen.com/products';submit(w,form);assert.equal(doc.querySelector('#passport-open').href,'https://www.mujeen.com/products');assert.deepEqual(errors,[])}finally{dom.window.close()}
});
