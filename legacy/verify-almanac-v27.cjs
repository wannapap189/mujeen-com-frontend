const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {Solar}=require('lunar-javascript'),A=require('./dist/almanac-engine-v27.js'),E=require('./dist/live-engine-v15.js');
const {JSDOM,VirtualConsole}=require('./.sites-local/qa/node_modules/jsdom');
test('17 November 2026 is Yi Wei: Goat, paired Horse, trio Pig/Rabbit and opposing Ox',()=>{
 const d=A.daily('2026-11-17',Solar);assert.equal(d.ganZhi,'乙未');assert.equal(d.animal,'羊');assert.equal(d.six,'馬');assert.deepEqual(d.three,['豬','兔']);assert.equal(d.clash,'牛');
 assert.equal(A.relationship(d.branch,'午'),'six');assert.equal(A.relationship(d.branch,'亥'),'three');assert.equal(A.relationship(d.branch,'丑'),'clash');assert.equal(A.relationship(d.branch,'未'),'same');assert.equal(A.relationship(d.branch,'申'),'other');
 assert.throws(()=>A.daily('2026-02-30',Solar));assert.throws(()=>A.relationship('未','<script>'));
});
test('All 12 branches have symmetric pairs and clashes and exactly two trio partners',()=>{
 for(const b of A.BRANCHES){const counts={};for(const c of A.BRANCHES){const r=A.relationship(b,c);assert.equal(r,A.relationship(c,b));counts[r]=(counts[r]||0)+1}assert.deepEqual(counts,{...counts,same:1,six:1,three:2,clash:1,other:7})}
 const before=E.dateKey(Date.parse('2026-11-17T15:59:59Z')),after=E.dateKey(Date.parse('2026-11-17T16:00:00Z'));assert.equal(before,'2026-11-17');assert.equal(after,'2026-11-18');assert.notEqual(A.daily(before,Solar).animal,A.daily(after,Solar).animal);
});
async function page(locale,fail=false){
 const errors=[],vc=new VirtualConsole();vc.on('jsdomError',e=>errors.push(e.message));const dom=new JSDOM(fs.readFileSync('dist/'+locale+'calendar/today/index.html','utf8'),{url:'https://preview.test/'+locale+'calendar/today/',runScripts:'outside-only',virtualConsole:vc,pretendToBeVisual:true}),w=dom.window;
 w.fetch=async()=>({ok:!fail,json:async()=>JSON.parse(fs.readFileSync('almanac-terms-v18.json'))});w.Solar=Solar;
 for(const file of ['live-engine-v15.js','almanac-engine-v27.js'])w.eval(fs.readFileSync('dist/'+file,'utf8'));
 let key='2026-11-17';w.MujeenLive.dateKey=()=>key;w.eval(fs.readFileSync('dist/almanac-v27.js','utf8'));await new Promise(r=>setTimeout(r,20));return{w,doc:w.document,errors,next(){key='2026-11-18';w.document.dispatchEvent(new w.Event('visibilitychange'))}};
}
test('Three-language controls reveal the chosen sign, preserve it through rollover and keep sources separate',async()=>{
 for(const locale of ['','en/','zh/']){const {w,doc,errors,next}=await page(locale);try{
  assert.equal(doc.querySelectorAll('[data-almanac]').length,1);assert.ok(doc.querySelector('#daily-calendar [data-live-module="lunar"]'));assert.equal(doc.querySelectorAll('[data-almanac-sign] option').length,13);
  const select=doc.querySelector('[data-almanac-sign]');select.value='丑';select.dispatchEvent(new w.Event('change',{bubbles:true}));assert.equal(doc.querySelector('[data-almanac-result]').dataset.relationship,'clash');assert.equal(w.localStorage.getItem('mujeen-almanac-sign'),'丑');
  select.value='午';select.dispatchEvent(new w.Event('change'));assert.equal(doc.querySelector('[data-almanac-result]').dataset.relationship,'six');next();assert.equal(doc.querySelector('[data-almanac-sign]').value,'午');assert.notEqual(doc.querySelector('[data-almanac-result]').dataset.relationship,'six');
  assert.ok(doc.querySelector('[data-almanac] a[href*="wikisource"]'));assert.ok(doc.querySelector('[data-almanac] a[href*="lunar-javascript"]'));assert.deepEqual(errors,[]);
 }finally{w.close()}}
});
test('Missing translations fail visibly without leaving stale almanac advice',async()=>{const {w,doc}=await page('',true);try{assert.equal(doc.querySelector('[data-almanac-sign]'),null);assert.match(doc.querySelector('[data-almanac-body]').textContent,/ไม่สำเร็จ/)}finally{w.close()}});
