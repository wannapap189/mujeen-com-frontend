import fs from 'node:fs';
import path from 'node:path';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
export function applyReviewDetails(){
 const configs=[
  {id:'muntra-siam-first-visit',old:'temple-v37/temple-deities-group.webp',image:'temple-v39/courtyard-deities-front.webp',second:12},
  {id:'muntra-siam-offerings-guide',old:'temple-v31/muntra-siam-offerings-guide.webp',image:'temple-v39/courtyard-deities-wide.webp',second:10}
 ];
 const alt=['ลานด้านหน้าวิหารเซียนมันตระสยาม มุมกว้างที่เห็นองค์เทพหลายองค์และป้ายชื่อวิหาร','A wide view of the front courtyard at Muntra Siam temple, with multiple deities and the temple sign','Muntra Siam 仙殿前庭廣角，呈現多尊神像與仙殿名牌'];
 const caption=['ลานสักการะวิหารเซียนมันตระสยาม · ภาพจากรายการมันตระสยาม เผยแพร่ 2 สิงหาคม 2569','The worship courtyard at Muntra Siam temple · Footage published by Muntra Siam on 2 August 2026','Muntra Siam 仙殿禮敬前庭 · 畫面出自2026年8月2日發布的 Muntra Siam 節目'];
 const sourceFile='articles-v29-temple.json',articles=JSON.parse(fs.readFileSync(sourceFile,'utf8'));
 for(const c of configs){const a=articles.find(a=>a.id===c.id);a.image=c.image;a.imageAlt=alt;a.imageCaption=caption;for(const s of a.sources)if(s[1].includes('I95Wu1ftODM'))s[1]='https://www.youtube.com/watch?v=I95Wu1ftODM&t='+c.second+'s';}
 fs.writeFileSync(sourceFile,JSON.stringify(articles,null,2)+'\n');
 const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?(e.name==='assets'?[]:walk(path.join(d,e.name))):[path.join(d,e.name)]);
 for(const f of walk('dist').filter(f=>f.endsWith('.html'))){let h=fs.readFileSync(f,'utf8'),old=h;for(const c of configs)h=h.replaceAll(c.old,c.image);if(old!==h)fs.writeFileSync(f,h);}
 for(const [i,locale] of ['th','en','zh'].entries()){
  const prefix=i?'/'+locale:'',root=path.join('dist',prefix),dataFile=path.join(root,'data.json'),data=JSON.parse(fs.readFileSync(dataFile,'utf8'));
  for(const c of configs){const a=data.articles.find(a=>a.id===c.id);if(a){a.image=c.image;a.imageAlt=alt[i];a.caption=caption[i];a.sources=a.sources?.map(s=>s[1].includes('I95Wu1ftODM')?[s[0],'https://www.youtube.com/watch?v=I95Wu1ftODM&t='+c.second+'s']:s);}
   const f=path.join(root,'articles',c.id,'index.html');let h=fs.readFileSync(f,'utf8');h=h.replace(/(<figure class="reader-image[^>]*>)[\s\S]*?<\/figure>/,`$1<img src="/assets/${c.image}" alt="${esc(alt[i])}" width="1920" height="1080"><figcaption>${esc(caption[i])}</figcaption></figure>`);h=h.replace(/(youtube\.com\/watch\?v=I95Wu1ftODM(?:&amp;|&)t=)\d+s/g,'$1'+c.second+'s');if(!h.includes('href="/review-v39.css"'))h=h.replace('</head>','<link rel="stylesheet" href="/review-v39.css"></head>');fs.writeFileSync(f,h);
  }
  fs.writeFileSync(dataFile,JSON.stringify(data));
  const ritualFile=path.join(root,'rituals/index.html');let html=fs.readFileSync(ritualFile,'utf8');
  const messages=['พิธีที่รวบรวมไว้เป็นเพียงส่วนหนึ่งของกิจกรรมที่ผ่านมา ติดตามข่าวสารจาก MUJEEN เพื่อทราบกำหนดพิธีและกิจกรรมครั้งต่อไป','These recordings show only a selection of past ceremonies and activities. Follow MUJEEN for announcements of upcoming ceremonies and events.','這裡只收錄部分過往儀式與活動。請持續關注 MUJEEN，了解之後的儀式日期與活動消息。'];
  const content=`<aside class="v8-note ritual-news-v39"><strong>${['ส่วนหนึ่งของพิธีและกิจกรรมที่ผ่านมา','A selection of past ceremonies','過往儀式與活動選錄'][i]}</strong><p>${messages[i]}</p><p>${['บันทึกย้อนหลังนี้ไม่ใช่ประกาศรอบพิธีที่เปิดจอง','Archive recordings do not announce currently bookable dates.','歷史影像並非目前開放預約的場次公告。'][i]}</p><a class="text-link" href="https://line.me/R/ti/p/%40mujeen" target="_blank" rel="noopener">${['ติดตามข่าวสารผ่าน LINE @mujeen','Follow updates on LINE @mujeen','透過 LINE @mujeen 追蹤消息'][i]} ↗</a></aside>`;
  if(html.includes('ritual-news-v39'))html=html.replace(/<aside class="v8-note ritual-news-v39">[\s\S]*?<\/aside>/,content);
  else html=html.replace(/<p class="v8-note">(?:คลิปเหล่านี้เป็นบันทึกย้อนหลัง|These are historical recordings|這些是歷史記錄|这些是历史记录)[\s\S]*?<\/p>/,content);
  fs.writeFileSync(ritualFile,html);
 }
 console.log('Review details: two wide courtyard photographs and a ritual news note in three languages.');
}
