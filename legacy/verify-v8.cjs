const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {test}=require('node:test');
const E=require('./dist/experience-engine.js');
test('Lottery CSV preserves zeroes, quoted cells and multiple prize occurrences',()=>{
 const rows=E.parseCsv('\uFEFFdate,first,last2,front3,back3\r\n2026-01-01,"000001",02,003;003,004;005\r\n2026-01-16,000002,02,003;006,007;008');
 assert.equal(rows[1].first,'000001');assert.equal(rows[1].last2,'02');assert.deepEqual(E.frequency(rows,'front3')[0],{number:'003',count:3});assert.deepEqual(E.frequency(rows,'last2'),[{number:'02',count:2}]);
 assert.equal(E.evaluate({date:'2026-01-01',field:'first',number:'000001'},rows),true);assert.equal(E.evaluate({date:'2026-01-01',field:'first',number:'1'},rows),false);assert.equal(E.evaluate({date:'2026-02-01',field:'last2',number:'02'},rows),null);
});
test('Lottery validation rejects malformed dates, truncated numbers, duplicate draws and formula cells',()=>{
 const header='date,first,last2,front3,back3\n';for(const row of ['2026-02-30,000001,01,,','2026-01-01,1,01,,','2026-01-01,000001,1,,','2026-01-01,000001,01,12,','2026-01-01,=1+1,01,,','2026-01-01,"000001,01,,'])assert.throws(()=>E.parseCsv(header+row));
 assert.throws(()=>E.parseCsv(header+'2026-01-01,000001,01,,\n2026-01-01,000002,02,,'),/duplicate_date/);
 assert.throws(()=>E.parseCsv('a,b,c\n1,2,3'),/headers/);assert.throws(()=>E.parseCsv('x'.repeat(1000001)),/file_large/);assert.throws(()=>E.parseCsv(header),/row_count/);
 assert.equal(E.validDate('2024-02-29'),true);assert.equal(E.validDate('2025-02-29'),false);
});
test('Card draws never duplicate a card and respect requested layout',()=>{
 assert.deepEqual(E.drawCards(3,()=>0),[0,1,2]);assert.deepEqual(E.drawCards(3,max=>max-1),[21,20,19]);assert.equal(E.drawCards(1,()=>0).length,1);assert.throws(()=>E.drawCards(4,()=>0));assert.throws(()=>E.drawCards(1,()=>22));
 const deck=JSON.parse(fs.readFileSync('dist/deck-v8.json'));assert.equal(deck.length,22);for(const c of deck){assert.equal(c.titles.length,3);assert.equal(c.meaning.length,3);assert.ok(c.meaning.every(Boolean))}
});
test('NFC links and explorer URLs reject unsafe schemes and lookalike domains',()=>{
 assert.equal(E.safePieceUrl('https://www.mujeen.com/products/abc'),'https://www.mujeen.com/products/abc');for(const u of ['javascript:alert(1)','http://mujeen.com/','https://mujeen.com.evil.test/','https://mujeen.com@evil.test/','https://evil.test@mujeen.com/','https://mujeen.com:8080/','https://localhost/'])assert.equal(E.safePieceUrl(u),null);
 const hash='0x'+'a'.repeat(64);assert.equal(E.transactionUrl('ethereum',hash),'https://etherscan.io/tx/'+hash);assert.equal(E.transactionUrl('base','javascript:alert(1)'),null);assert.equal(E.transactionUrl('other',hash),null);
});
test('All previous design URLs resolve to pink; styles work before deferred scripts',()=>{
 for(const search of ['','?look=classic','?look=jade','?look=paper','?look=invalid']){const links={'paper-design':{media:'not all'},'jade-design':{media:'all'}},html={dataset:{}};vm.runInNewContext(fs.readFileSync('dist/look.js','utf8'),{URLSearchParams,location:{search},document:{documentElement:html,getElementById:id=>links[id]}});assert.equal(html.dataset.look,'paper');assert.equal(links['paper-design'].media,'all');assert.equal(links['jade-design'].media,'not all')}
 for(const locale of ['','en/','zh/']){const h=fs.readFileSync('dist/'+locale+'index.html','utf8');assert.ok(h.includes('data-look="paper"'));assert.ok(h.includes('id="paper-design" media="all"'));assert.ok(!h.includes('design-selector'));for(const anchor of ['/rewards/#play','/lottery/','/tarot/'])assert.ok(h.includes(anchor));}
});
test('New tools are localized, real controls exist, and scripts parse',()=>{
 for(const file of ['dist/app.js','dist/en/app.js','dist/zh/app.js','dist/completion-v8.js','dist/experience-engine.js','dist/b-world.js'])new vm.Script(fs.readFileSync(file,'utf8'));
 for(const locale of ['','en/','zh/'])for(const [route,markers]of Object.entries({'tarot/':['id="tarot-form"','id="tarot-history-list"'],'lottery/':['id="lottery-file"','id="lottery-form"','id="forecast-form"'],'services/':['data-enquiry','data-copy-enquiry'],'stories/muntra-siam/':['data-video="HqPMff5AFe8"','data-video="EkBDjptZPTQ"'],'passport/':['id="passport-form"','id="transaction-form"'],'rewards/':['data-learning-history','id="knowledge-game"']})){const html=fs.readFileSync('dist/'+locale+route+'index.html','utf8');for(const m of markers)assert.ok(html.includes(m),locale+route+': '+m)}
});
test('Knowledge game scoring and replay protection remain correct in every language',()=>{
 const engine=require('./dist/game-engine.js'),all=JSON.parse(fs.readFileSync('dist/game-learning-v8.json'));for(const questions of all){let p={};for(const q of questions){p=engine.answer(questions,p,q.id,q.correct);assert.deepEqual(engine.answer(questions,p,q.id,(q.correct+1)%3),p)}assert.equal(engine.score(questions,p),30);assert.deepEqual(engine.restore(questions,JSON.parse(JSON.stringify(p))),p);assert.deepEqual(engine.restore(questions,{unknown:10}),{});}
});
