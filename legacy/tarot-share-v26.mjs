import fs from 'node:fs';
import path from 'node:path';
import {tarotDeck} from './tarot-content-v18.mjs';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export function addTarotSharePages(){
 for(const [index,lang] of ['th','en','zh'].entries()){
  const L=a=>a[index],prefix=lang==='th'?'':'/'+lang;
  const template=fs.readFileSync(path.join('dist',prefix,'stories/index.html'),'utf8');
  for(const card of tarotDeck){
   const number=String(card.id).padStart(2,'0'),route=`tarot/card/${number}/`;
   const body=`<section class="wrap tarot-share-page"><a class="text-link" href="${prefix}/tarot/">← ${L(['เปิดไพ่มูจีน','MUJEEN Tarot','MUJEEN 塔羅'])}</a><div class="tarot-share-layout"><figure><img src="/assets/tarot-v18/front-${number}.webp" width="1080" height="1620" alt="${esc(L(card.titles))} · ${esc(L(card.deity))}"></figure><div><span class="eyebrow">MUJEEN TAROT · ARCHIVE · ${number} / 21</span><h1>${esc(L(card.titles))}</h1><p class="tarot-share-name">${esc(card.name)} · ${esc(L(card.deity))}</p><h2>${L(['ลองมองสัญลักษณ์ในไพ่','Look inside the card','看看牌中的象徵'])}</h2><p>${esc(L(card.symbols))}</p><p>${L(['ภาพกระดาษซ้อนของสี่หูห้าตา ถ่ายทอดองค์ประกอบจากไพ่ทาโรต์ชุดเมเจอร์อาร์คานา ชวนมองเรื่องเดิมจากอีกมุมหนึ่ง','Layered-paper Sihuhata art reimagines Major Arcana symbolism, offering another way to look at a familiar question.','四耳五眼的層疊紙藝重新演繹大阿爾克那象徵，邀請你換個角度看待熟悉的問題。'])}</p><a class="button" href="${prefix}/tarot/">${L(['ลองไพ่ชุดใหม่ 52 ใบ','Try the new 52-card deck','試試全新 52 張牌'])} ↗</a><a class="text-link" href="${prefix}/tarot/guide/">${L(['วิธีดูไพ่และความหมายสัญลักษณ์','How the reading works','占讀方式與象徵說明'])} ↗</a><p class="tarot-share-context">${L(['ไพ่เป็นพื้นที่ทบทวนและมองทางเลือก ไม่ใช่การรับรองเหตุการณ์ในอนาคต','A reading offers reflection and possibilities, without guaranteeing future events.','占讀提供反思與選擇，不保證未來事件。'])}</p></div></div></section>`;
   let html=template.replace(/<main id="main">[\s\S]*?<\/main>/,`<main id="main">${body}</main>`).replace('</head>','<link rel="stylesheet" href="/tarot-share-v26.css"></head>');
   html=html.replace(/href="(\/(?:en\/|zh\/)?)stories\/" lang=/g,`href="$1${route}" lang=`).replaceAll('/tarot/guide/','/tarot/#tarot-how');
   const file=path.join('dist',prefix,route,'index.html');fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,html);
  }
 }
 console.log('Tarot sharing: 22 public card pages in three languages, each with its own social image.');
}
