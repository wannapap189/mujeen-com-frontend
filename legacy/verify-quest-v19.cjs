const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const Q=require('./dist/quest-engine-v19.js'),G=require('./dist/game-engine.js');
const sets=JSON.parse(fs.readFileSync('dist/quest-catalog-v19.json','utf8'));
test('Thirty sourced questions align across languages and rotate through ten days without repeats',()=>{
 const ids=sets[0].map(q=>q.id);for(const set of sets){assert.equal(set.length,30);assert.deepEqual(set.map(q=>q.id),ids);const visited=[];for(let d=1;d<=10;d++){const daily=Q.daily(set,'2026-11-'+String(d).padStart(2,'0'));assert.equal(daily.length,3);visited.push(...daily.map(q=>q.id))}assert.equal(new Set(visited).size,30);assert.deepEqual(Q.daily(set,'2026-11-01'),Q.daily(set,'2026-11-11'));for(const q of set){assert.ok(q.correct>=0&&q.correct<q.choices.length);assert.ok(fs.existsSync('dist/assets/'+q.image));assert.ok(fs.existsSync('dist'+q.url+'index.html'));}}
 assert.throws(()=>Q.daily(sets[0],'2026-02-31'));
});
test('First answer remains immutable, invalid answers are ignored and restored scores are bounded',()=>{
 const questions=sets[0],q=questions[0];let answers=G.answer(questions,{},q.id,(q.correct+1)%q.choices.length);answers=G.answer(questions,answers,q.id,q.correct);assert.equal(G.score(questions,answers),0);assert.equal(Object.keys(answers).length,1);
 const restored=G.restore(questions,{[q.id]:q.correct,unknown:0,[questions[1].id]:999});assert.equal(G.score(questions,restored),10);assert.equal(Object.keys(restored).length,1);
 const complete=Object.fromEntries(questions.map(q=>[q.id,q.correct]));assert.equal(G.score(questions,complete),300);
});
