import fs from 'node:fs';
import path from 'node:path';
import {tarotDeck} from './oracle52-content.mjs';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
export function addOracle52SharePages(){
 for(const [i,lang] of ['th','en','zh'].entries()){
  const L=a=>a[i],prefix=lang==='th'?'':'/'+lang,template=fs.readFileSync(path.join('dist',prefix,'stories/index.html'),'utf8');
  for(const c of tarotDeck){
   const route=`tarot/oracle/${String(c.number).padStart(2,'0')}/`,body=`<section class="wrap tarot-share-page"><a class="text-link" href="${prefix}/tarot/">← MUJEEN · ORACLE 52</a><div class="tarot-share-layout"><figure><img src="${c.art}" width="720" height="1080" alt="${esc(L(c.titles))}"></figure><div><span class="eyebrow">${String(c.number).padStart(2,'0')} / 52 · ${esc(L(c.group))}</span><h1>${esc(L(c.titles))}</h1><p>${esc(L(c.deity))}</p><p>${esc(L(c.symbols))}</p><a class="button" href="${prefix}/tarot/?deck=oracle52-v1&amp;cards=${c.id}">${L(['เปิดอ่านไพ่ใบนี้','Read this card','閱讀這張牌'])} ↗</a><p>${L(['เข้าสู่ระบบสมาชิกเพื่ออ่านความหมาย จุดที่ควรระวัง และแนวคิดสำหรับก้าวต่อไป','Sign in for the interpretation, points to consider and next steps.','登入後閱讀牌義、注意之處與下一步。'])}</p><a class="text-link" href="${c.sourceUrl}" target="_blank" rel="noopener">${L(['เรื่องราวต้นทางจาก อ.แขก มันตระสยาม','Original story from Ajarn Khaek','Ajarn Khaek 原始故事'])} ↗</a><p class="tarot-share-context">${L(['คำอ่านและรูปแบบการจับไพ่สร้างสรรค์โดย MUJEEN จากเรื่องราวต้นทาง ไม่ใช่คำทำนายจากอาจารย์','Readings and spreads are MUJEEN editorial creations inspired by the source story, not the teacher’s predictions.','解讀與牌陣由 MUJEEN 根據故事創作，並非老師的預言。'])}</p></div></div></section>`;
   let html=template.replace(/<main id="main">[\s\S]*?<\/main>/,`<main id="main">${body}</main>`).replace('</head>','<link rel="stylesheet" href="/tarot-share-v26.css"></head>');
   html=html.replace(/href="(\/(?:en\/|zh\/)?)stories\/" lang=/g,`href="$1${route}" lang=`);
   const file=path.join('dist',prefix,route,'index.html');fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,html);
  }
 }
}
