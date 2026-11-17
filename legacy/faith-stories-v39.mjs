import fs from 'node:fs';
import path from 'node:path';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
export const faithSelections=[
 ['caishen','fortune',['จีน · เทพโชคลาภ','China · Fortune','中國 · 財運']],
 ['fushimi-inari-kyoto','fortune',['ญี่ปุ่น · การค้า','Japan · Business','日本 · 商業']],
 ['guanyu-and-integrity','deities',['คติจีน · กวนอู','Chinese traditions · Guan Yu','華人信仰 · 關公']],
 ['yue-lao-red-thread','love',['ฮ่องกงและไต้หวัน · ความรัก','Hong Kong & Taiwan · Love','香港與台灣 · 姻緣']],
 ['xiahai-city-god-taipei','love',['ไต้หวัน · ขอพรคู่ครอง','Taiwan · Relationships','台灣 · 姻緣祈願']],
 ['mazu','deities',['ชุมชนจีนทั่วโลก · มาจู่','Chinese communities · Mazu','各地華人社群 · 媽祖']],
 ['thian-hock-keng-singapore','worship',['สิงคโปร์ · ไหว้มาจู่','Singapore · Mazu worship','新加坡 · 媽祖信仰']],
 ['thean-hou-kuala-lumpur','worship',['มาเลเซีย · มาจู่และกวนอิม','Malaysia · Mazu & Guanyin','馬來西亞 · 媽祖與觀音']],
 ['wong-tai-sin-hong-kong','worship',['ฮ่องกง · ขอพรและเซียมซี','Hong Kong · Prayer & divination','香港 · 祈福與求籤']],
 ['che-kung-sha-tin','fortune',['ฮ่องกง · แชกงและกังหัน','Hong Kong · Che Kung','香港 · 車公與風車']],
 ['man-mo-hong-kong','worship',['ฮ่องกง · การเรียนและการงาน','Hong Kong · Study & work','香港 · 學業與工作']],
 ['sensoji-tokyo','worship',['ญี่ปุ่น · กวนอิมและโอมิคุจิ','Japan · Kannon & omikuji','日本 · 觀音與御神籤']],
 ['guanyin-three-observances','deities',['พุทธจีน · วันสำคัญกวนอิม','Chinese Buddhism · Guanyin','漢傳佛教 · 觀音紀念日']],
 ['tian-gong-jade-emperor','deities',['คติจีน · เทียนกง','Chinese traditions · Tian Gong','華人信仰 · 天公']],
 ['tainan-grand-mazu-temple','love',['ไต้หวัน · มาจู่และเย่ว์เหล่า','Taiwan · Mazu & Yue Lao','台灣 · 媽祖與月老']]
];
export function addFaithStories(){
 for(const [i,lang]of ['th','en','zh'].entries()){
  const L=a=>a[i],prefix=i?'/'+lang:'',p=s=>prefix+s,file=path.join('dist',prefix,'stories/index.html');
  const all=JSON.parse(fs.readFileSync(path.join('dist',prefix,'data.json'),'utf8')).articles;
  const items=faithSelections.map(([id,topic,place])=>{const a=all.find(a=>a.id===id);if(!a)throw Error('Missing faith article '+id);return {...a,topic,place};});
  const hero=all.find(a=>a.id==='mazu');
  const filters=[['all',['ทั้งหมด','All stories','全部']],['deities',['รู้จักองค์เทพ','Meet the deities','認識神明']],['fortune',['โชคลาภและการค้า','Fortune & business','財運與商業']],['love',['ขอพรความรัก','Love & relationships','姻緣祈願']],['worship',['วิธีไหว้และขอพร','Worship & prayer','敬奉與祈福']]];
  const card=a=>`<article class="people-card" data-faith-topic="${a.topic}"><a class="people-art" href="${p('/articles/'+a.id+'/')}"><img src="/assets/${esc(a.image)}" alt="${esc(a.imageAlt)}" width="1200" height="800" loading="lazy"><span aria-hidden="true">↗</span></a><div><span class="eyebrow">${esc(L(a.place))}</span><h2><a href="${p('/articles/'+a.id+'/')}">${esc(a.title)}</a></h2><p>${esc(a.desc)}</p><a class="text-link" href="${p('/articles/'+a.id+'/')}">${L(['อ่านเรื่องและวิธีบูชา','Read the story & observance','閱讀故事與敬奉方式'])} ↗</a></div></article>`;
  const body=`<section class="wrap faith-hero-v39"><div><span class="eyebrow">MUJEEN · FAITH AROUND THE WORLD</span><h1>${L(['เทพเจ้า ความเชื่อ และการขอพร<br><em>เรื่องศรัทธาจากทั่วโลก</em>','Deities, devotion and prayer.<br><em>Faith around the world.</em>','神明、信仰與祈願<br><em>世界各地的敬奉故事</em>'])}</h1><p>${L(['ทำไมผู้คนจึงบูชาองค์นี้ ขอพรเรื่องอะไร และแต่ละแห่งไหว้กันอย่างไร พบเรื่องโชคลาภ การค้า ความรัก และความคุ้มครอง ผ่านเรื่องราวจากฮ่องกง ไต้หวัน ญี่ปุ่น สิงคโปร์ และมาเลเซีย','Who do people worship, what do they pray for, and how do traditions differ? Explore fortune, business, love and protection through accounts from Hong Kong, Taiwan, Japan, Singapore and Malaysia.','人們敬奉哪位神明、祈求甚麼、各地習俗又有何不同？從香港、台灣、日本、新加坡與馬來西亞的故事，認識財運、商業、姻緣與守護信仰。'])}</p><a class="text-link" href="#profiles">${L(['เลือกเรื่องที่อยากรู้','Choose a story','選擇感興趣的故事'])} ↓</a></div><a class="faith-hero-art-v39" href="${p('/articles/mazu/')}"><img src="/assets/${hero.image}" alt="${esc(hero.imageAlt)}" width="1200" height="800"><span>${L(['มาจู่ · ศรัทธาที่เดินทางข้ามทะเล','Mazu · A faith that crosses the sea','媽祖 · 跨越海洋的信仰'])} ↗</span></a></section><section class="wrap section" id="profiles"><div class="faith-filters-v39" role="group" aria-label="${L(['เลือกหัวข้อ','Choose a topic','選擇主題'])}">${filters.map(([key,label])=>`<button type="button" data-faith-filter="${key}" aria-pressed="${key==='all'}">${L(label)}</button>`).join('')}</div><div class="people-grid" data-faith-grid>${items.map(card).join('')}</div><p class="people-context">${L(['แต่ละเรื่องระบุแหล่งข้อมูลจากผู้ดูแลศาสนสถาน หน่วยงานวัฒนธรรม หรือพิพิธภัณฑ์ ภาพปกเป็นงานประกอบของ MUJEEN ส่วนคำอธิบายพิธีและคุณของเทพเล่าตามความเชื่อของแต่ละพื้นที่','Each article identifies sources from custodians, cultural institutions or museums. Covers are MUJEEN illustrations; descriptions of divine qualities and observance follow the traditions concerned.','各篇列明宗教場所管理方、文化機構或博物館的來源。封面為 MUJEEN 插畫；神德與儀式說明依各地信仰脈絡呈現。'])}</p></section><section class="wrap people-temple"><div><span class="eyebrow">THAILAND · MUNTRA SIAM</span><h2>${L(['จากเรื่องศรัทธาทั่วโลก<br>มารู้จักผู้คนของวิหารเซียน','From traditions around the world<br>to the people of Muntra Siam.','從各地信仰故事<br>走近 Muntra Siam 的人們。'])}</h2><p>${L(['อ่านเรื่องราวและฟังบทสัมภาษณ์ลูกศิษย์ อ.แขก มันตระสยาม ทั้งจุดเริ่มต้นการเรียนรู้ ความผูกพัน และความตั้งใจกลับมาทำบุญ','Read and hear students’ accounts of learning with Ajarn Khaek Muntra Siam, their connections with the community and their wish to give back.','閱讀並聆聽 Ajarn Khaek Muntra Siam 學員的學習經歷、社群情誼及回饋心意。'])}</p><a class="button" href="${p('/stories/muntra-siam/')}">${L(['อ่านเรื่องลูกศิษย์และชมคลิปสั้น','Student stories & short excerpts','學員故事與短片'])} ↗</a></div><div class="people-temple-mark" aria-hidden="true"><img src="/assets/mujeen-icon.svg" alt=""><span>MUJEEN STORIES</span></div></section>`;
  let html=fs.readFileSync(file,'utf8').replace(/<main id="main">[\s\S]*?<\/main>/,`<main id="main">${body}</main>`);
  if(!html.includes('src="/faith-stories-v39.js'))html=html.replace('</head>','<link rel="stylesheet" href="/review-v39.css"><script defer src="/faith-stories-v39.js"></script></head>');
  fs.writeFileSync(file,html);
 }
 console.log('Faith stories: 15 articles on deities, fortune, prayer and worship, in three languages.');
}
