import fs from 'node:fs';
import path from 'node:path';
import {articleView} from './article-view.mjs';

const esc = value => String(value ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const category = ['ผู้คนและแรงบันดาลใจ','People & inspiration','人物與靈感'];
const bookmark = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4Z"/></svg>';
const ui = [
 ['หน้าหลัก','Home','首頁'],['คลังความรู้','Knowledge library','知識庫'],
 ['ฉบับร่างเรียบเรียงใหม่ · รอผู้ดูแลตรวจทาน','Edited by MUJEEN','MUJEEN 編輯整理'],
 ['บันทึกไว้','Save','收藏'],['ในบทความนี้','In this article','本文內容'],
 ['คำตอบสั้น ๆ','At a glance','重點先讀'],['เช็กลิสต์นำไปใช้','Take it into your visit','參訪前的小提醒'],
 ['แหล่งข้อมูล','Sources','資料來源'],['คำถามที่พบบ่อย','Frequently asked questions','常見問題'],
 ['เปลี่ยนความสนใจ ให้เป็นการเรียนรู้ต่อ','Keep exploring with MUJEEN','繼續探索 MUJEEN'],
 ['สำรวจหนังสือฟรี','Explore the free library','探索免費書庫'],['สำรวจวิหารออนไลน์','Explore the temple','探索仙殿']
];

export function addPeopleFaith() {
 const entries = JSON.parse(fs.readFileSync('articles-v41-faith-people.json','utf8'));
 if (!entries.length || new Set(entries.map(x=>x.id)).size !== entries.length) throw Error('Expected distinct faith profiles');
 const originalIds = new Set(JSON.parse(fs.readFileSync('articles-v25-people.json','utf8')).map(x=>x.id));
 const metadata = [...entries, {
  id:'muntra-siam-thirty-million-story',group:'thai',sourceDate:'2025-11-07',
  country:['ประเทศไทย','Thailand','泰國'], person:['คุณเจี๊ยบและครอบครัว','Khun Jeab and her family','Khun Jeab 與家人'],
  publisher:['เดลินิวส์','Dailynews','Dailynews'],eventDateLabel:['ข่าว 7 พฤศจิกายน 2568','News report · 7 November 2025','新聞報道 · 2025年11月7日'],
  image:'people-faith-v41/jeab-family-news.jpg',
  imageAlt:['คุณเจี๊ยบและครอบครัวร่วมทำบุญกับ อ.แขก ในภาพข่าวเดลินิวส์','Khun Jeab and her family contributing with Ajarn Khaek in the Dailynews photograph','Dailynews 照片中的 Khun Jeab 家人與 Ajarn Khaek'],
  imageCaption:['ภาพจากข่าวเดลินิวส์ เดือนพฤศจิกายน 2568','Photograph from Dailynews reporting in November 2025','圖片來源：Dailynews，2025年11月報道'],
  sources:[['Dailynews · Family interview · 7 November 2025','https://www.dailynews.co.th/news/5278340/']], knowledgeScopes:['ajarn']
 }, {
  id:'jeab-family-giving-back',group:'thai',sourceDate:'2025-11-07',
  country:['ประเทศไทย','Thailand','泰國'], person:['คุณเจี๊ยบและครอบครัว','Khun Jeab and her family','Khun Jeab 與家人'],
  publisher:['รายการมันตระสยาม','Muntra Siam','Muntra Siam'],eventDateLabel:['สัมภาษณ์ 7 พฤศจิกายน 2568','Interview · 7 November 2025','訪談 · 2025年11月7日'],
  sources:[['Muntra Siam · Family interview · 7 November 2025','https://www.youtube.com/watch?v=h0FL0AioUU8&t=155s']], knowledgeScopes:['ajarn']
 }];
 const manifest = [];
 for (const [i,locale] of ['th','en','zh'].entries()) {
  const L = row => row[i], prefix = i ? '/'+locale : '';
  const file = route => path.join('dist', prefix, route);
  const route = id => prefix+'/articles/'+id+'/';
  const data = JSON.parse(fs.readFileSync(file('data.json'),'utf8'));
  for (const a of data.articles) {
   if (originalIds.has(a.id)) a.category = L(['ภูมิปัญญากับชีวิต','Wisdom for everyday life','生活智慧']);
  }
  for (const item of metadata) {
   const a = data.articles.find(x=>x.id===item.id);
   if (!a) throw Error('Missing faith profile in build: '+item.id);
   a.category = L(category);
   a.knowledgeScopes = item.knowledgeScopes;
   a.storyGroup = item.group;
   a.sourcePublicationDate = item.sourceDate;
   a.sourcePublisher = L(item.publisher);
   if (item.image) { a.image = item.image; a.imageAlt = L(item.imageAlt); a.caption = L(item.imageCaption); }
   a.sources = [...new Map([...(a.sources || []),...item.sources].map(s=>[s[1],s])).values()];
   if (entries.includes(item)) {
    Object.assign(a,{title:L(item.title),desc:L(item.desc),lead:L(item.lead),answer:L(item.answer),body:item.sections.map(s=>[L(s.heading),L(s.text)]),checks:item.checks.map(L),faq:item.faq.map(f=>[L(f.q),L(f.a)]),tags:['people','faith',item.group]});
   }
  }
  fs.writeFileSync(file('data.json'), JSON.stringify(data));
  const profiles = metadata.map(item=>({...data.articles.find(a=>a.id===item.id), meta:item}));
  profiles.sort((a,b)=>(b.meta.sourceDate||'').localeCompare(a.meta.sourceDate||''));
  const sourcePanel = item => `<section class="press-source-v41" aria-label="${L(['ข่าวและบทสัมภาษณ์ต้นฉบับ','Original reporting and interviews','原始報道與訪談'])}"><div><span class="eyebrow">${L(['จากสื่อต้นทาง','FROM THE ORIGINAL SOURCE','原始來源'])}</span><p><strong>${esc(L(item.publisher))}</strong> · ${esc(L(item.eventDateLabel))}</p></div><a class="button outline" href="${esc(item.sources[0][1])}" target="_blank" rel="noopener noreferrer">${L(['อ่านต้นฉบับ','Read the original','閱讀原文'])} ↗</a></section>`;
  const card = (a, heading='h2') => `<article class="people-card faith-person-v41" data-person-group="${a.meta.group}" data-person-country="${esc(L(a.meta.country))}" data-person-title="${esc(a.title+' '+L(a.meta.person)+' '+L(a.meta.publisher))}"><a class="people-art" href="${route(a.id)}"><img src="/assets/${esc(a.image)}" alt="${esc(a.imageAlt)}" loading="lazy" width="1200" height="800"><span aria-hidden="true">↗</span></a><div><p class="faith-person-country-v41">${esc(L(a.meta.country))} · ${esc(L(a.meta.person))}</p><${heading}><a href="${route(a.id)}">${esc(a.title)}</a></${heading}><p>${esc(a.desc)}</p><p class="faith-person-date-v41">${esc(L(a.meta.publisher))}<br>${esc(L(a.meta.eventDateLabel))}</p><div class="faith-person-links-v41"><a class="text-link" href="${route(a.id)}">${L(['อ่านเรื่องนี้','Read the story','閱讀故事'])} ↗</a><a class="faith-original-link-v41" href="${esc(a.meta.sources[0][1])}" target="_blank" rel="noopener noreferrer">${L(['เปิดต้นฉบับ','Original source','原始來源'])} ↗</a></div></div></article>`;
  const attach = html => {
   if (!html.includes('href="/people-v26.css')) html=html.replace('</head>','<link rel="stylesheet" href="/people-v26.css"></head>');
   if (!html.includes('href="/people-faith-v41.css')) html=html.replace('</head>','<link rel="stylesheet" href="/people-faith-v41.css"></head>');
   if (!html.includes('src="/people-faith-v41.js')) html=html.replace('</body>','<script src="/people-faith-v41.js" defer></script></body>');
   return html;
  };
  for (const item of entries) {
   const a = data.articles.find(x=>x.id===item.id);
   let body = articleView(a,bookmark);
   body=body.replace('บทความฉบับร่างสำหรับตรวจทาน ยังไม่ได้รับการรับรองจาก อ.แขก ภาพประกอบไม่ใช้ยืนยันสถานที่ พิธี หรือผลลัพธ์',L(['MUJEEN เรียบเรียงจากแหล่งข้อมูลที่ระบุ วันที่ด้านบนเป็นวันที่ของข่าวหรือเรื่องต้นทาง ภาพแสดงพร้อมเครดิตเจ้าของภาพ','MUJEEN has edited this account from the sources listed. Dates identify the original reporting or account; photographs retain their source credits.','MUJEEN 根據所列來源整理。上方日期指原始報道或故事日期；照片附原始來源。']));
   for (const row of ui) body=body.replaceAll(row[0],i?row[i]:row[0]==='ฉบับร่างเรียบเรียงใหม่ · รอผู้ดูแลตรวจทาน'?'เรียบเรียงโดย MUJEEN':row[0]);
   if (i) body=body.replace(/href="\/(?!assets\/)/g,`href="${prefix}/`);
   const share=`<div class="v18-story-share" data-story-share><span>${L(['แชร์บทความนี้','Share this article','分享本文'])}</span><a class="button outline" data-share-facebook target="_blank" rel="noopener noreferrer">Facebook ↗</a><button class="button outline" type="button" data-share-copy>${L(['คัดลอกลิงก์','Copy link','複製連結'])}</button><span role="status" data-share-status></span></div>`;
   body=body.replace('</header>',share+'</header>'+sourcePanel(item));
   const related=profiles.filter(x=>x.id!==item.id&&x.meta.group===item.group).slice(0,3);
   body+=`<section class="wrap section faith-related-v41"><div class="section-head"><h2>${L(['อ่านเรื่องศรัทธาต่อ','More stories of faith','繼續閱讀信仰故事'])}</h2><a class="text-link" href="${prefix}/articles/category/people/?group=${item.group}">${L(['ดูเรื่องทั้งหมด','All stories','所有故事'])} ↗</a></div><div class="people-grid">${related.map(a=>card(a,'h3')).join('')}</div></section>`;
   const target=file('articles/'+a.id+'/index.html');
   let html=fs.readFileSync(target,'utf8').replace(/<main id="main">[\s\S]*?<\/main>/,`<main id="main">${body}</main>`);
   html=html.replace('<article class="reader">','<article class="reader press-reader-v41">');
   fs.writeFileSync(target,attach(html));
  }
  for (const item of metadata.filter(x=>!entries.includes(x))) {
   const target=file('articles/'+item.id+'/index.html');
   let html=fs.readFileSync(target,'utf8').replace(/<section class="press-source-v41"[\s\S]*?<\/section>/g,'');
   html=html.replace('</header><figure', '</header>'+sourcePanel(item)+'<figure');
   if (item.image) html=html.replace(/(<figure class="reader-image[^>]*>)[\s\S]*?<\/figure>/,`$1<img src="/assets/${item.image}" alt="${esc(L(item.imageAlt))}"><figcaption>${esc(L(item.imageCaption))}</figcaption></figure>`);
   fs.writeFileSync(target,attach(html));
  }
  const thaiCount=profiles.filter(a=>a.meta.group==='thai').length,worldCount=profiles.length-thaiCount;
  const hubBody=`<section class="wrap people-intro faith-people-intro-v41"><span class="eyebrow">MUJEEN · PEOPLE, FAITH & STORIES</span><h1>${L(['ผู้คน ศรัทธา<br><em>และเรื่องราวที่อยากส่งต่อ</em>','People, faith<br><em>and stories worth sharing.</em>','人物與信仰<br><em>值得分享的故事</em>'])}</h1><p>${L(['เรื่องการบูชาเทพ การขอพร และความผูกพันกับสถานที่ศักดิ์สิทธิ์ จากคนดังทั่วโลกถึง อ.แขกและลูกศิษย์ อ่านเรื่องพร้อมภาพ บทสัมภาษณ์ และข่าวต้นทางให้ตามต่อ','Deity worship, prayers and connections with sacred places—from people around the world to Ajarn Khaek and his students. Explore photographs, source illustrations, interviews and original reporting.','從世界各地的人物，到 Ajarn Khaek 與學員，認識敬神、祈願與聖地情誼。每篇附來源照片或插圖、訪談或原始報道，方便延伸閱讀。'])}</p><nav class="people-nav"><a href="${prefix}/stories/">${L(['รู้จักเทพและธรรมเนียมทั่วโลก','Deities and traditions worldwide','世界神明與敬奉習俗'])} ↗</a><a href="${prefix}/journeys/muntra-siam/">${L(['รู้จักวิหารเซียนมันตระสยาม','Discover Muntra Siam temple','認識 Muntra Siam 仙殿'])} ↗</a></nav></section><section class="wrap section" data-people-collection><div class="faith-person-toolbar-v41"><div class="faith-person-filters-v41" role="group" aria-label="${L(['เลือกกลุ่มเรื่อง','Choose a collection','選擇故事分類'])}">${[['all',profiles.length,['ทุกเรื่อง','All stories','全部故事']],['thai',thaiCount,['อ.แขกและเรื่องราวจากสื่อไทย','Ajarn Khaek & Thai stories','Ajarn Khaek 與泰國故事']],['world',worldCount,['ศรัทธาของผู้คนทั่วโลก','Faith around the world','世界人物的信仰']]].map(([key,count,label])=>`<button class="chip${key==='all'?' active':''}" type="button" data-person-filter="${key}" aria-pressed="${key==='all'}">${L(label)} <span>${count}</span></button>`).join('')}</div><label class="faith-person-search-v41"><span>${L(['ค้นหาคน องค์เทพ หรือประเทศ','Search a person, deity or place','搜尋人物、神明或地點'])}</span><input type="search" data-person-search placeholder="${L(['เช่น อ.แขก มาจู่ พระพิฆเนศ ญี่ปุ่น','Try Mazu, Ganesha, Japan','例如：媽祖、象神、日本'])}"></label></div><p class="faith-person-count-v41" data-person-count role="status" data-count-template="${L(['แสดง {count} เรื่อง','Showing {count} stories','顯示 {count} 篇故事'])}">${L([`แสดง ${profiles.length} เรื่อง`,`Showing ${profiles.length} stories`,`顯示 ${profiles.length} 篇故事`])}</p><div class="people-grid faith-people-grid-v41">${profiles.map(a=>card(a)).join('')}</div><p data-person-empty hidden>${L(['ยังไม่พบเรื่องที่ตรงกับคำค้น ลองเปลี่ยนคำหรือเลือกทุกเรื่อง','No matching story yet. Try another word or choose all stories.','找不到符合的故事，請更換關鍵字或選擇全部。'])}</p></section>`;
  const categoryFile=file('articles/category/people/index.html');
  fs.writeFileSync(categoryFile,attach(fs.readFileSync(categoryFile,'utf8').replace(/<main id="main">[\s\S]*?<\/main>/,`<main id="main">${hubBody}</main>`)));
  const thaiItems=profiles.filter(a=>a.meta.group==='thai');
  const templeBody=`<section class="wrap people-intro"><span class="eyebrow">MUJEEN · MUNTRA SIAM IN THE STORIES</span><h1>${L(['อ.แขก มันตระสยาม<br><em>ผ่านข่าว บทสัมภาษณ์ และเรื่องเล่าลูกศิษย์</em>','Ajarn Khaek Muntra Siam<br><em>Reporting, interviews and student stories.</em>','Ajarn Khaek Muntra Siam<br><em>報道、訪談與學員故事</em>'])}</h1><p>${L(['รู้จักคำอธิบายเรื่ององค์เทพและพิธีกรรม พร้อมฟังประสบการณ์ของผู้คนที่ผูกพันกับวิหารเซียน แต่ละเรื่องมีวันที่ ภาพ และแหล่งต้นทางให้อ่านหรือฟังต่อ','Explore explanations of devotional figures and rituals, alongside experiences of the temple community. Every story identifies its date, imagery and original source.','認識神祇與儀式的講解，也聆聽仙殿社群的經歷。各篇附日期、照片與原始來源，方便繼續閱讀或聆聽。'])}</p><nav class="people-nav"><a href="${prefix}/articles/category/people/?group=world">${L(['ศรัทธาของผู้คนทั่วโลก','Faith around the world','世界人物的信仰'])} ↗</a><a href="${prefix}/journeys/muntra-siam/">${L(['สำรวจวิหารเซียน','Explore the temple','探索仙殿'])} ↗</a></nav></section><section class="wrap section"><div class="people-grid">${thaiItems.map(a=>card(a)).join('')}</div><p class="people-context">${L(['เรื่องข่าวของครอบครัวคุณเจี๊ยบและเรื่องการให้ เป็นคนละมุมจากครอบครัวเดียวกัน','The news account and giving-back story are two perspectives from the same Khun Jeab family.','Khun Jeab 的新聞與回饋故事，是同一家庭的兩個面向。'])}</p><div class="button-row"><a class="button" href="${prefix}/private-consultation/?topic=visit">${L(['สอบถามการเยี่ยมชมและกิจกรรม','Ask about visits and activities','查詢參訪與活動'])} ↗</a></div></section>`;
  const templeFile=file('stories/muntra-siam/index.html');
  fs.writeFileSync(templeFile,attach(fs.readFileSync(templeFile,'utf8').replace(/<main id="main">[\s\S]*?<\/main>/,`<main id="main">${templeBody}</main>`)));
  const teaser=`<section class="wrap section faith-people-teaser-v41" data-people-teaser><div class="section-head"><div><span class="eyebrow">PEOPLE & DEVOTION</span><h2>${L(['เมื่อศรัทธาอยู่ในชีวิตของผู้คน','When faith becomes part of a life','當信仰走進人們的生活'])}</h2></div><a class="text-link" href="${prefix}/articles/category/people/">${L(['อ่านเรื่องผู้คนทั้งหมด','All people stories','全部人物故事'])} ↗</a></div><div class="people-grid">${profiles.filter(a=>a.meta.group==='world').slice(0,3).map(a=>card(a,'h3')).join('')}</div></section>`;
  const storiesFile=file('stories/index.html');
  let stories=fs.readFileSync(storiesFile,'utf8').replace(/<section class="wrap section faith-people-teaser-v41"[\s\S]*?<\/section>/g,'');
  stories=stories.replace('<section class="wrap section" id="profiles">',teaser+'<section class="wrap section" id="profiles">');
  fs.writeFileSync(storiesFile,attach(stories));
  for (const target of [file('articles/index.html'), file('knowledge/ajarn-khaek/index.html')]) {
   let html=fs.readFileSync(target,'utf8');
   html=html.replace(/(<article\b[^>]*>[\s\S]*?<\/article>)/g,cardHtml=>{
    const id=cardHtml.match(/data-save="([^"]+)"/)?.[1];
    const entry=profiles.find(a=>a.id===id);if (!entry) return cardHtml;
    return cardHtml.replace(/data-knowledge="[^"]*"/,'data-knowledge="'+entry.knowledgeScopes.join(' ')+'"');
   });
   fs.writeFileSync(target,html);
  }
  if (!i) manifest.push(...profiles.map(a=>({id:a.id,group:a.meta.group,sourcePublicationDate:a.meta.sourceDate,publisher:a.meta.publisher,sources:a.sources,image:a.image,imageCredit:a.meta.imageCaption||null})));
 }
 fs.writeFileSync('dist/people-faith-v41.json',JSON.stringify(manifest,null,2));
 fs.writeFileSync('dist/people-faith-v41.css',`.faith-people-intro-v41{padding-bottom:0}.faith-person-toolbar-v41{display:flex;flex-wrap:wrap;gap:1.5rem;align-items:end;border-top:1px solid #dda0b7;padding-top:1.5rem;margin-bottom:1rem}.faith-person-filters-v41{display:flex;gap:.65rem;flex-wrap:wrap;flex:1}.faith-person-filters-v41 .chip{font-size:1rem;line-height:1.55;white-space:normal;text-align:left}.faith-person-filters-v41 .chip span{display:inline-flex;justify-content:center;align-items:center;min-width:1.6rem;height:1.6rem;border-radius:50%;margin-left:.35rem;background:#ffd275;color:#54142d;font-size:.85rem}.faith-person-search-v41{display:grid;gap:.4rem;font-size:.9rem;min-width:260px}.faith-person-search-v41 input{width:100%;min-height:48px;border:1px solid #c77796;border-radius:12px;background:#fffaf3;padding:.65rem 1rem;font:inherit;font-size:1rem;color:#3b2230}.faith-person-count-v41{font-size:.9rem;color:#765568}.faith-person-v41{display:flex;flex-direction:column}.faith-person-v41[hidden]{display:none!important}.faith-person-v41 .people-art{background:#ede1dc;aspect-ratio:3/2}.faith-person-v41 .people-art img{height:100%;width:100%;object-fit:contain;aspect-ratio:auto}.faith-person-v41>div{display:flex;flex-direction:column;flex:1}.faith-person-v41 h2,.faith-person-v41 h3{font-size:1.28rem;line-height:1.65;margin:.55rem 0 .7rem}.faith-person-v41 h3 a{color:inherit;text-decoration:none}.faith-person-v41 p{font-size:1rem;line-height:1.85}.faith-person-v41 .faith-person-country-v41{font-size:.8rem;color:#88501f;margin:0}.faith-person-v41 .faith-person-date-v41{font-size:.8rem;line-height:1.7;margin-top:auto;padding-top:1rem;color:#795968}.faith-person-links-v41{display:flex;gap:.7rem 1rem;justify-content:space-between;align-items:center;flex-wrap:wrap}.faith-original-link-v41{font-size:.8rem;color:#8c3252}.press-source-v41{display:flex;gap:1rem 2rem;align-items:center;justify-content:space-between;border:1px solid #df9cb7;background:#f9e5ed;border-radius:18px;padding:1.3rem 1.5rem;margin:1.8rem auto;max-width:1060px}.press-source-v41 p{margin:.4rem 0 0;font-size:.95rem}.press-source-v41 .eyebrow{font-size:.75rem}.press-reader-v41 .reader-image img{width:100%;max-height:660px;object-fit:contain;background:#eee3dc}.press-reader-v41 .reader-image figcaption{font-size:.82rem;line-height:1.75}.press-reader-v41 .reader-body p{font-size:1.08rem;line-height:2}.faith-people-teaser-v41{border-top:1px solid #e7b9cb}.faith-person-search-v41 input:focus-visible,.faith-person-filters-v41 button:focus-visible{outline:3px solid #2847b2;outline-offset:3px}@media(max-width:650px){.press-source-v41{display:block;padding:1.1rem}.press-source-v41 .button{margin-top:1rem}.faith-person-search-v41{width:100%;min-width:0}.faith-person-filters-v41 .chip{font-size:.92rem}.faith-person-v41 h2,.faith-person-v41 h3{font-size:1.22rem}}`);
 fs.writeFileSync('dist/people-faith-v41.js',`(()=>{for(const root of document.querySelectorAll('[data-people-collection]')){const buttons=[...root.querySelectorAll('[data-person-filter]')],cards=[...root.querySelectorAll('[data-person-group]')],input=root.querySelector('[data-person-search]'),count=root.querySelector('[data-person-count]'),empty=root.querySelector('[data-person-empty]');let group=new URL(location.href).searchParams.get('group')||'all';if(!buttons.some(b=>b.dataset.personFilter===group))group='all';function apply(){const query=(input?.value||'').trim().toLocaleLowerCase();let total=0;for(const card of cards){const matches=(group==='all'||card.dataset.personGroup===group)&&(!query||(card.dataset.personTitle+' '+card.dataset.personCountry).toLocaleLowerCase().includes(query));card.hidden=!matches;if(matches)total++}for(const button of buttons){const selected=button.dataset.personFilter===group;button.setAttribute('aria-pressed',String(selected));button.classList.toggle('active',selected)}if(count)count.textContent=count.dataset.countTemplate.replace('{count}',String(total));if(empty)empty.hidden=total!==0}for(const button of buttons)button.addEventListener('click',()=>{group=button.dataset.personFilter;const url=new URL(location.href);if(group==='all')url.searchParams.delete('group');else url.searchParams.set('group',group);history.replaceState(null,'',url);apply()});input?.addEventListener('input',apply);window.addEventListener('popstate',()=>{group=new URL(location.href).searchParams.get('group')||'all';if(!buttons.some(b=>b.dataset.personFilter===group))group='all';apply()});apply()}})();`);
 console.log(`People and faith: ${entries.length} new articles, ${metadata.length} profiles in three languages.`);
}
