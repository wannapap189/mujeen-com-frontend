import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const pages=JSON.parse(fs.readFileSync(new URL('../packages/content/pages.json',import.meta.url),'utf8'));
const catalog=JSON.parse(fs.readFileSync(new URL('../packages/content/catalog.json',import.meta.url),'utf8'));
test('the selected pink design, complete editorial routes and widget data survive migration',()=>{
 assert.equal(Object.keys(pages).length,1215);
 for(const lang of ['th','en','zh'])assert.equal(catalog[lang].articles.length,241);
 for(const prefix of ['','en/','zh/']){
  for(const y of [2026,2027])for(let m=1;m<=12;m++)assert.ok(pages[prefix+'calendar/'+y+'/'+String(m).padStart(2,'0')+'/']);
  for(const route of ['calendar/','calendar/today/','calendar/chinese/','calendar/thai/','calendar/festivals/','journeys/muntra-siam/','private-consultation/'])assert.ok(pages[prefix+route]);
  assert.equal(pages[prefix+'tarot/card/17/'].imagePath,'/assets/tarot-social-v26/17.webp');
  const schema=JSON.parse(pages[prefix+'articles/lotus-and-calm/'].body.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert.ok(schema.some(x=>x['@type']==='Article'&&x.citation.length>0));
 }
 for(const prefix of ['', 'en/', 'zh/'])for(const route of ['', 'world/', 'temple/', 'articles/', 'library/', 'my-mujeen/', 'rewards/', 'lottery/', 'rituals/', 'stories/', 'compare/'])assert.ok(pages[prefix+route],prefix+route);
 // data-src belongs to a deferred JSON payload; only an actual src attribute executes a script.
 for(const page of Object.values(pages)){assert.doesNotMatch(page.body,/<script[^>]*\ssrc=/i);assert.ok(Array.isArray(page.scripts));}
 for(const file of ['sanctuary-paper-v6.png','tarot-v18/front-17.webp','tarot-v18/back.webp','greetings-v18/mazu.webp'])assert.ok(fs.existsSync(new URL('../apps/frontend/public/assets/'+file,import.meta.url)));
 for(const locale of ['','en/','zh/']){assert.ok(pages[locale+'tarot/'].body.includes('id="tarot-data"'));assert.ok(pages[locale+'temple/offering/']);assert.ok(pages[locale+'rewards/'].quest);}
 assert.equal(catalog.th.books.length,6);
 assert.equal(JSON.stringify(catalog).includes('"correct"'),false);
 for(const prefix of ['','en/','zh/']){const cards=JSON.parse(pages[prefix+'tarot/'].body.match(/id="tarot-data">([\s\S]*?)<\/script>/)[1]);assert.equal(cards.length,52);assert.ok(cards.every(c=>!Object.hasOwn(c,'reading')&&!Object.hasOwn(c,'meaning')&&!Object.hasOwn(c,'caution')));}
});
