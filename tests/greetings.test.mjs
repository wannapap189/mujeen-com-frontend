import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import fs from 'node:fs';
import {greetingDeities,sharedWishes,greetingThemes} from '../legacy/greetings-content-v10.mjs';

const require=createRequire(import.meta.url);
const daily=require('../legacy/dist/daily-engine-v10.js');
const deck=daily.createCardDeck(greetingDeities.length,sharedWishes.length+1,greetingThemes.length);

test('the expanded deck reaches every deity and combination before the daily cycle repeats',()=>{
 assert.equal(deck.combinations,198);
 const first=daily.dayNumber('2026-12-02'),seen=new Set(),deities=new Set();
 for(let offset=0;offset<deck.combinations;offset++){
  const date=new Date((first+offset)*86400000).toISOString().slice(0,10);
  const selection=deck.dailyCard(date,37);
  seen.add(selection.index);deities.add(greetingDeities[selection.deity].id);
  assert.ok(selection.blessing<sharedWishes.length+1&&selection.theme<greetingThemes.length);
 }
 assert.equal(seen.size,198);
 assert.equal(deities.size,11);
 assert.ok(deities.has('guanyin')&&deities.has('ju-si'));
 assert.deepEqual(deck.card(198),deck.card(0));
 // The legacy decoder remains available to migrate existing saved designs.
 assert.equal(daily.combinations,180);
 assert.deepEqual(daily.card(179),{index:179,deity:9,blessing:5,theme:2});
});

test('automatic selection includes the new deity and avoids recent designs',()=>{
 const juSi=10;
 const seen=Array.from({length:198},(_,i)=>i).filter(i=>i!==juSi&&i!==0);
 assert.equal(deck.chooseCard(0,seen,.5).deity,juSi);
 assert.notEqual(deck.chooseCard(juSi,[juSi],.5).index,juSi);
 assert.equal(deck.restoreHistory([{index:197,date:'2026-12-02'},{index:198,date:'2026-12-02'}]).length,1);
});

test('every greeting has readable descriptions, artwork and a real article destination',()=>{
 const pages=JSON.parse(fs.readFileSync(new URL('../packages/content/pages.json',import.meta.url),'utf8'));
 for(const deity of greetingDeities){
  assert.equal(deity.description.length,3);
  assert.ok(deity.description.every(text=>text.trim().length>40));
  assert.ok(fs.existsSync(new URL('../apps/frontend/public/assets/'+deity.image,import.meta.url)));
  if(deity.article)for(const prefix of ['','en/','zh/'])assert.ok(pages[prefix+'articles/'+deity.article+'/']);
  else assert.equal(deity.route,'/devotion/ju-si-hu-ong-ia/');
 }
 for(const prefix of ['','en/','zh/']){
  const html=pages[prefix+'greetings/'].body;
  const embedded=JSON.parse(html.match(/id="greeting-data">([\s\S]*?)<\/script>/)[1]);
  assert.equal(embedded.deities.length,11);
  assert.ok(embedded.deities.every(deity=>deity.description.length===3));
  assert.match(html,/id="greeting-deity-description"/);
  assert.match(html,/data-greeting-deity="guanyin"/);
  assert.match(html,/data-greeting-deity="ju-si"/);
  const options=html.match(/<select name="deity"[^>]*>([\s\S]*?)<\/select>/)[1];
  assert.equal((options.match(/<option /g)||[]).length,11);
  assert.ok(!html.includes('180'));
 }
});
