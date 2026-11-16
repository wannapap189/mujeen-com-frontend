const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const engine=require('./dist/game-engine.js');
for(const locale of ['','en/','zh/']){
 const html=fs.readFileSync('dist/'+locale+'rewards/index.html','utf8');
 const questions=JSON.parse(html.match(/<script type="application\/json" id="knowledge-game-data">([\s\S]*?)<\/script>/)[1]);
 let progress={};
 for(const q of questions){progress=engine.answer(questions,progress,q.id,q.correct);const before=engine.score(questions,progress);const duplicate=engine.answer(questions,progress,q.id,(q.correct+1)%q.choices.length);assert.equal(engine.score(questions,duplicate),before);assert.deepEqual(duplicate,progress);assert.ok(fs.existsSync('dist/assets/'+q.image));if(q.paperImage)assert.ok(fs.existsSync('dist/assets/'+q.paperImage));}
 assert.equal(engine.score(questions,progress),30);assert.deepEqual(engine.restore(questions,JSON.parse(JSON.stringify(progress))),progress);
 const bad=engine.answer(questions,{},questions[0].id,-1);assert.deepEqual(bad,{});
 const wrong=engine.answer(questions,{},questions[0].id,(questions[0].correct+1)%3);assert.equal(engine.score(questions,wrong),0);assert.equal(engine.nextIndex(questions,wrong,0),1);
 for(const badSaved of [null,[],{unknown:100},{[questions[0].id]:'0'},{[questions[0].id]:100}])assert.deepEqual(engine.restore(questions,badSaved),{});
 for(const name of ['app.js'])new vm.Script(fs.readFileSync('dist/'+locale+name,'utf8'));
 const home=fs.readFileSync('dist/'+locale+'index.html','utf8');assert.equal((home.match(/<nav id="navigation"/g)||[]).length,1);for(const anchor of ['data-look="paper"','/rewards/#play','/lottery/','/discover/#cards'])assert.ok(home.includes(anchor),locale+anchor);
}
for(const [search,want] of [['','paper'],['?look=classic','paper'],['?look=paper','paper'],['?look=jade','paper'],['?look=invalid','paper']]){const links={'paper-design':{media:'not all'},'jade-design':{media:'not all'}},html={dataset:{}};vm.runInNewContext(fs.readFileSync('dist/look.js','utf8'),{URLSearchParams,location:{search},document:{documentElement:html,getElementById:id=>links[id]}});assert.equal(html.dataset.look,want);assert.equal(links['paper-design'].media,want==='classic'?'not all':'all');assert.equal(links['jade-design'].media,want==='jade'?'all':'not all')}
for(const look of ['classic','paper','jade']){const image={src:'/assets/sanctuary-v5.webp',dataset:{paperSrc:'/assets/sanctuary-paper-v6.png'}};const start=fs.readFileSync('dist/app.js','utf8').split('const localeBase=')[0]+'})();';vm.runInNewContext(start,{URL,location:{pathname:'/',href:'https://example.test/'},document:{documentElement:{dataset:{look}},querySelector:()=>null,querySelectorAll:s=>s==='[data-paper-src]'?[image]:[]}});assert.equal(image.src,look==='classic'?'/assets/sanctuary-v5.webp':look==='paper'?'/assets/sanctuary-paper-v6.png':'/assets/sanctuary-jade-b2.png')}
console.log('PASS: 3-language question data, scoring, replay protection, progress restoration, invalid-state handling, game images, script syntax, home tool links, selected pink design and startup image switching.');
