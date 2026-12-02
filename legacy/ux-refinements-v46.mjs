import fs from 'node:fs';
import path from 'node:path';

// A final, repeatable refinement pass over the approved editorial build.
export function refineUxV46(){
 const out='dist';
 const configFile='book-platform.json';
 const config=JSON.parse(fs.readFileSync(configFile,'utf8'));
 if(config.url){const u=new URL(config.url);if(u.protocol!=='https:'&&!(u.protocol==='http:'&&['127.0.0.1','localhost'].includes(u.hostname)))throw Error('Book platform must use HTTPS or loopback.');}
 fs.writeFileSync(path.join(out,configFile),JSON.stringify(config));
 fs.writeFileSync(path.join(out,'ux-v46.css'),fs.readFileSync('ux-v46.css'));
 fs.writeFileSync(path.join(out,'ux-v46.js'),fs.readFileSync('ux-v46.js'));
 const walk=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()&&!['assets'].includes(e.name)?walk(path.join(dir,e.name)):e.isFile()&&e.name.endsWith('.html')?[path.join(dir,e.name)]:[]);
 const bookNames=['home','work','sihuhata','facai','immortal','workbook'];
 for(const file of walk(out)){
  const rel=path.relative(out,file).replaceAll('\\','/'),i=rel.startsWith('en/')?1:rel.startsWith('zh/')?2:0,prefix=['','/en','/zh'][i];
  const L=a=>a[i];let html=fs.readFileSync(file,'utf8');
  html=html.replaceAll('ขอรับ eBook ฟรี','สอบถามหนังสือดิจิทัล').replaceAll('รับ eBook ฟรี','หนังสือและคู่มืออ่านฟรี');
  html=html.replace(/<link[^>]*href="\/ux-v46.css"[^>]*>/g,'').replace(/<script[^>]*src="\/ux-v46.js"[^>]*><\/script>/g,'');
  html=html.replace('<head>','<head><script defer src="/ux-v46.js"></script>').replace('</head>','<link rel="stylesheet" href="/ux-v46.css"></head>');
  if(rel===(prefix.slice(1)?prefix.slice(1)+'/':'')+'index.html'){
   html=html.replace(/<div class="hero-actions">[\s\S]*?<\/div>/,`<div class="hero-actions"><a class="button" href="${prefix}/journeys/muntra-siam/">${L(['รู้จักวิหารเซียนมันตระสยาม','Discover Muntra Siam','認識曼特拉暹羅仙殿'])} ↗</a><a class="text-link" href="#discover">${L(['เลือกเรื่องที่อยากรู้','Find a story for you','選擇想了解的故事'])} ↗</a></div>`);
   html=html.replace(/<div class="hero-reading">[\s\S]*?<\/div>/,`<div class="hero-reading"><a href="${prefix}/articles/">${L(['อ่านเรื่ององค์เทพและความเชื่อ','Deities and traditions','神祇與信仰故事'])} ↗</a><a href="${prefix}/library/">${L(['หนังสือและคู่มืออ่านฟรี','Books and free web guides','書籍與免費網上指南'])} ↗</a></div>`);
   for(const id of ['daily-catalog','recommendation-data']){
    html=html.replace(new RegExp('<script type="application/json" id="'+id+'">([\\s\\S]*?)<\\/script>'),(_,json)=>{
     let data=JSON.parse(json);
     const pick=(a,keys)=>Object.fromEntries(keys.filter(k=>k in a).map(k=>[k,a[k]]));
     if(id==='daily-catalog')data=data.map(a=>pick(a,['id','title','category','image','imageAlt']));
     else{const ids=new Set(data.groups.flatMap(g=>g.topics.flatMap(t=>t.articles)));data.articles=data.articles.filter(a=>ids.has(a.id)).map(a=>pick(a,['id','title','image','imageAlt','answer','desc']));}
     const url=prefix+'/'+id+'-v46.json';fs.writeFileSync(path.join(out,url.slice(1)),JSON.stringify(data));
     return `<script type="application/json" id="${id}" data-src="${url}"></script>`;
    });
   }
  }
  const book=bookNames.find(id=>rel===(prefix.slice(1)?prefix.slice(1)+'/':'')+'library/'+id+'/index.html');
  const bridge=`<section class="book-platform-v46" data-book-platform><h2>${L(['หนังสือดิจิทัลของ MUJEEN','MUJEEN digital books','MUJEEN 數位書籍'])}</h2><p>${L(['เลือกอ่านหรือซื้อหนังสือผ่านแพลตฟอร์มหนังสือของเรา ภาษา ราคา และสิทธิ์เข้าอ่านแสดงที่แพลตฟอร์ม','Read or purchase through our book platform. Editions, prices and reading access are shown there.','透過我們的書籍平台閱讀或購買；語言版本、價格及閱讀權限以平台顯示為準。'])}</p><a class="button" data-platform-link href="${config.url||'https://line.me/R/ti/p/%40mujeen'}" target="_blank" rel="noopener noreferrer">${config.url?L(['ไปที่แพลตฟอร์มหนังสือ','Open the book platform','前往書籍平台']):L(['สอบถามการเข้าอ่านกับทีม','Ask the team about access','向團隊查詢閱讀方式'])} ↗</a><p class="platform-note" data-platform-note>${config.url?L(['เปิดแพลตฟอร์มหนังสือในแท็บใหม่ ใช้บัญชีและสิทธิ์ของระบบนั้น','Opens the book platform in a new tab. Use that platform’s account and access.','將於新分頁開啟書籍平台，請使用該平台的帳戶及閱讀權限。']):L(['ระหว่างเตรียมช่องทางเข้าอ่านหนังสือดิจิทัล สอบถามทีมผ่าน LINE ได้ คู่มือฟรีบนหน้านี้ยังอ่านได้ทันที','While the digital-book access link is being prepared, ask us on LINE. Free web guides remain available now.','數位書籍入口準備期間，可透過 LINE 查詢；本頁免費網上指南仍可即時閱讀。'])}</p></section>`;
  if(book){
   html=html.replace(/<form data-enquiry[^>]*>[\s\S]*?<\/form>/,bridge);
   html=html.replace(/<[^>]+data-enquiry-output[^>]*>[\s\S]*?<\/[^>]+>/,'');
   for(const text of ['ขอรับหนังสือผ่านทีมมูจีน','Request a book through MUJEEN','向 MUJEEN 團隊索取書籍'])html=html.replace(text,L(['อ่านหนังสือดิจิทัล','Read digital books','閱讀數位書籍']));
  }
  if(rel===(prefix.slice(1)?prefix.slice(1)+'/':'')+'library/index.html')html=html.replace('</main>',`<div class="wrap">${bridge}</div></main>`);
  fs.writeFileSync(file,html);
 }
 // Keep existing selection logic; load its compact locale payload near the relevant section.
 for(const [file,marker,load]of [
  ['recommendations-v15.js',"const data=JSON.parse(raw.textContent)","const data=await window.MujeenLoadData(raw)"],
  ['daily-v10.js',"const articles=JSON.parse($('#daily-catalog').textContent)","const articles=await window.MujeenLoadData($('#daily-catalog'))"]
 ]){
  const p=path.join(out,file);let code=fs.readFileSync(p,'utf8');
  if(code.includes(marker))code=code.replace('(()=>','(async()=>').replace(marker,load).replace(/\}\)\(\);\s*$/, "})().catch(()=>{});\n");
  fs.writeFileSync(p,code);
 }
 console.log('UX v46: clear book access, mobile type and deferred locale-only home data.');
}
