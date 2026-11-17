import fs from 'node:fs';
import path from 'node:path';
// Curated from the cited primary explanations, not from a claim that MUJEEN authored the tradition.
const maoshan=new Set(['maoshan-feng-shui','feng-shui-curtains','feng-shui-front-door','feng-shui-kitchen','feng-shui-bedroom','maoshan-cicada','pangu-talisman','maoshan-star-walk','sky-incense-burner','maoshan-new-year','shop-sales-slow','air-conditioning-care','tall-building-near-home','front-yard-assessment','north-window-dark-room','ajarn-khaek-maoshan-lineage','muntra-siam-courtyard-stars','muntra-siam-offerings-guide','muntra-siam-star-walking-ritual']);
export function addKnowledgeFilters(){
 const thai=JSON.parse(fs.readFileSync('dist/data.json','utf8')).articles;
 const ajarn=new Set(thai.filter(a=>a.sources?.some(s=>/muntra|มันตระ|แขก/i.test(s[0])&&/^https:\/\/www\.youtube\.com\/watch\?/.test(s[1]))).map(a=>a.id));
 for(const a of JSON.parse(fs.readFileSync('articles-v41-faith-people.json','utf8')))if(a.knowledgeScopes.includes('ajarn'))ajarn.add(a.id);
 for(const id of maoshan)if(!ajarn.has(id))throw Error('Missing cited teacher source: '+id);
 for(const [i,locale]of ['th','en','zh'].entries()){
  const L=a=>a[i],prefix=i?'/'+locale:'',file=r=>path.join('dist',prefix,r),labels={all:L(['ทุกสายความรู้','All perspectives','所有知識來源']),maoshan:L(['ฮวงจุ้ยเต๋าเหมาซาน','Maoshan Taoist feng shui','茅山道教風水']),ajarn:L(['ความรู้จาก อ.แขก มันตระสยาม','From Ajarn Khaek Muntra Siam','來自 Ajarn Khaek Muntra Siam 的知識'])};
  const catalog=JSON.parse(fs.readFileSync(file('data.json'),'utf8'));
  for(const a of catalog.articles)a.knowledgeScopes=[...(ajarn.has(a.id)?['ajarn']:[]),...(maoshan.has(a.id)?['maoshan']:[])];
  fs.writeFileSync(file('data.json'),JSON.stringify(catalog));
  let html=fs.readFileSync(file('articles/index.html'),'utf8');
  const filters=`<section class="knowledge-filters-v27" aria-label="${L(['เลือกตามสายความรู้','Choose a knowledge source','依知識來源選擇'])}"><span class="eyebrow">LEARN FROM THE SOURCE</span><h2>${L(['เลือกอ่านตามสายความรู้','Choose a perspective','依知識來源閱讀'])}</h2><div class="knowledge-chips-v27">${['all','maoshan','ajarn'].map((key,n)=>`<button type="button" class="chip${n?'':' active'}" data-source-filter="${key}" aria-pressed="${!n}">${labels[key]} <span>${key==='all'?thai.length:key==='maoshan'?maoshan.size:ajarn.size}</span></button>`).join('')}</div><p>${L(['หมวดอาจารย์รวบรวมคำอธิบายจากช่องมันตระสยาม บทสัมภาษณ์ และเรื่องจากสื่อที่ระบุแหล่งต้นทาง พร้อมการเรียบเรียงของ MUJEEN เลือกหมวดเรื่องหรือค้นคำร่วมกับปุ่มเหล่านี้ได้','The teacher collection brings together explanations from Muntra Siam, interviews and sourced media stories, with editorial context from MUJEEN. Combine these buttons with a topic or search.','老師專區收錄 Muntra Siam 原始講解、訪談及附來源的媒體故事，並由 MUJEEN 整理背景。可同時配合主題分類或關鍵字搜尋。'])}</p></section>`;
  if(!html.includes('<div class="library-caption">'))throw Error('Article library anchor missing');
  html=html.replace('<div class="library-caption">',filters+'<div class="library-caption">').replace(/<article class="article-card[^>]*>[\s\S]*?<\/article>/g,card=>{const id=card.match(/data-save="([^"]+)"/)?.[1];const scopes=[...(ajarn.has(id)?['ajarn']:[]),...(maoshan.has(id)?['maoshan']:[])];return card.replace('<article ','<article data-knowledge="'+scopes.join(' ')+'" ')}).replace('</head>','<link rel="stylesheet" href="/knowledge-filters-v27.css"></head>').replace('</body>','<script src="/knowledge-filters-v27.js" defer></script></body>');
  fs.writeFileSync(file('articles/index.html'),html);
  const app=file('app.js');let js=fs.readFileSync(app,'utf8');
  if(!js.includes('function sourceMatches(')){
   js=js.replace('function filterArticles(){','function filterArticles(){const scope=document.querySelector("[data-source-filter].active")?.dataset.sourceFilter||"all";function sourceMatches(card){return scope==="all"||(card.dataset.knowledge||"").split(" ").includes(scope)}');
   js=js.replace('const show=(active===','const show=sourceMatches(c)&&(active===');
  }fs.writeFileSync(app,js);
  const hub=file('knowledge/ajarn-khaek/index.html');let page=fs.readFileSync(hub,'utf8');page=page.replace('<main id="main">',`<main id="main"><nav class="wrap knowledge-shortcuts-v27" aria-label="${labels.all}"><a class="button" href="${prefix}/articles/?source=ajarn">${labels.ajarn} · ${ajarn.size} ↗</a><a class="button outline" href="${prefix}/articles/?source=maoshan">${labels.maoshan} · ${maoshan.size} ↗</a></nav>`).replace('</head>','<link rel="stylesheet" href="/knowledge-filters-v27.css"></head>');fs.writeFileSync(hub,page);
 }
 console.log(`Knowledge filters: ${ajarn.size} source-linked articles; ${maoshan.size} curated Maoshan articles.`);
}
