import {createRequire} from 'node:module';
import test from 'node:test';
import assert from 'node:assert/strict';
import cards from '../legacy/oracle52-content.json' with {type:'json'};
const E=createRequire(import.meta.url)('../legacy/dist/tarot-engine-v18.js');
test('52 unique numbered cards with distinct readings in three languages',()=>{
 assert.equal(cards.length,52);assert.equal(new Set(cards.map(c=>c.reading[0])).size,52);
 assert.deepEqual(cards.map(c=>c.id),Array.from({length:52},(_,i)=>i));
 for(const c of cards){assert.equal(c.number,c.id+1);for(const key of ['titles','reading','meaning','caution'])assert.ok(c[key].length===3&&c[key].every(v=>typeof v==='string'&&v.trim()));assert.match(c.sourceUrl,/^https:\/\//);}
});
test('shuffle contains all 52 cards and accepts only valid random indices',()=>{
 for(let n=0;n<25;n++){const result=E.shuffle(max=>Math.floor(Math.random()*max));assert.equal(result.length,52);assert.equal(new Set(result).size,52);assert.ok(result.every(id=>id>=0&&id<52));}
 assert.throws(()=>E.shuffle(max=>max));
});
test('only 1, 3, 5 distinct cards are accepted; legacy links and records stay separate',()=>{
 for(const ids of [[51],[0,28,51],[0,1,2,3,51]])assert.equal(E.validIds(ids),true);
 for(const ids of [[],[0,1],[0,0,2],[52],[-1],[1.5]])assert.equal(E.validIds(ids),false);
 assert.equal(E.shared('?cards=17'),null);assert.deepEqual(E.shared('?deck=oracle52-v1&cards=0,28,51'),[0,28,51]);
 assert.equal(E.restore([{ids:[17],at:new Date().toISOString()}]).length,0);
 const record={ids:[51],at:new Date().toISOString(),date:'2026-12-01',deckVersion:'oracle52-v1'};
 assert.equal(E.daily(record,'2026-12-01'),record);assert.equal(E.daily(record,'2026-12-02'),null);assert.equal(E.restore([record]).length,1);
});
