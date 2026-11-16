const fs=require('node:fs'),assert=require('node:assert/strict'),{test}=require('node:test');
const read=route=>fs.readFileSync('dist/'+route+'index.html','utf8');
test('All six original books remain discoverable beside six complete web readers',()=>{
 const guides=JSON.parse(fs.readFileSync('library-starters-v26.json','utf8'));
 for(const prefix of ['','en/','zh/']){
  const html=read(prefix+'library/');assert.equal((html.match(/class="v8-book-cover"/g)||[]).length,6);
  for(const g of guides){assert.ok(html.includes('/library/read/'+g.id+'/'));const reader=read(prefix+'library/read/'+g.id+'/');assert.ok(reader.includes('data-reader-print'));assert.ok((reader.match(/<h2[ >]/g)||[]).length>=5);assert.ok(!reader.includes('กำลังทำ'));}
 }
});
test('Global people and temple archive stay separate and identify original videos',()=>{
 for(const prefix of ['','en/','zh/']){
  const html=read(prefix+'stories/');assert.equal((html.match(/class="people-card"/g)||[]).length,10);assert.equal((html.match(/data-video="/g)||[]).length,4);assert.ok(html.includes('/stories/muntra-siam/'));
  const archive=read(prefix+'stories/muntra-siam/');assert.ok(archive.includes('2017'));assert.ok(archive.includes('2018'));
 }
});
test('Shared tarot URLs have the exact card artwork and public metadata without private readings',()=>{
 for(const prefix of ['','en/','zh/'])for(let n=0;n<22;n++){
  const id=String(n).padStart(2,'0'),html=read(prefix+'tarot/card/'+id+'/');assert.ok(html.includes('/assets/tarot-v18/front-'+id+'.webp'));assert.ok(html.includes('/assets/tarot-social-v26/'+id+'.webp'));assert.ok(html.includes('/tarot/?cards='+n));assert.ok(!html.includes('id="tarot-data"'));
 }
});
test('Public HTML does not expose private commercial targets',()=>{
 const html=fs.readdirSync('dist',{recursive:true}).filter(p=>p.endsWith('.html')).map(p=>fs.readFileSync('dist/'+p,'utf8')).join(' ');
 for(const pattern of [/5,?900\s*(?:บาท|THB)/i,/1,?000\s*องค์ต่อแบบ/,/600\s*ชุด/])assert.doesNotMatch(html,pattern);
});
