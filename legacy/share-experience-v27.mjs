import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
export function addShareExperience(){
 const runtime=fs.readFileSync('dist/completion-v8.js','utf8'),raw=runtime.match(/const reflections=([\s\S]*?);let index=/)?.[1];
 if(!raw)throw Error('Missing reflection collection');
 const rows=JSON.parse(JSON.stringify(vm.runInNewContext('('+raw+')')));
 if(!runtime.includes("dataset.reflectionId=index"))fs.writeFileSync('dist/completion-v8.js',runtime.replace('function renderDaily(){',"function renderDaily(){$('#daily-reflection').dataset.reflectionId=index;"));
 for(const [i,locale] of ['th','en','zh'].entries()){
  const L=a=>a[i],prefix=i?'/'+locale:'',filename=r=>path.join('dist',prefix,r,'index.html');
  let greeting=fs.readFileSync(filename('greetings'),'utf8');
  greeting=greeting.replace('</head>','<link rel="stylesheet" href="/greeting-v27.css"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Serif+TC:wght@600&display=swap"></head>');fs.writeFileSync(filename('greetings'),greeting);
  const controls=`<div class="reflection-export-v31"><strong>${L(['ภาพพร้อมโพสต์ Facebook','Ready for a Facebook photo post','適合 Facebook 圖片貼文'])}</strong><p>${L(['บันทึกภาพ แล้วแนบในโพสต์ Facebook ของคุณ หรือเลือกแชร์ภาพผ่านแอปบนอุปกรณ์','Save the image and attach it to your Facebook post, or share it through an app on your device.','儲存圖片後附於 Facebook 貼文，或使用裝置上的應用程式分享圖片。'])}</p></div><div class="reflection-actions-v27"><a class="button" data-reflection-download download>${L(['บันทึกภาพสำหรับ Facebook','Save Facebook post image','儲存 Facebook 貼文圖片'])} ↓</a><button class="button outline" data-reflection-share type="button" disabled>${L(['แชร์ภาพ','Share image','分享圖片'])} ↗</button><a class="text-link" data-reflection-facebook target="_blank" rel="noopener noreferrer">${L(['แชร์ลิงก์ใน Facebook','Share link on Facebook','分享 Facebook 連結'])} ↗</a></div><p data-reflection-status role="status" aria-live="polite"></p>`;
  const attribution=L(['ข้อคิดเรียบเรียงโดย MUJEEN','An original reflection by MUJEEN','MUJEEN 原創思考']);
  const data=rows.map((r,id)=>({id,quote:r[0][i],action:r[1][i]}));
  const json=`<script type="application/json" id="reflection-data">${JSON.stringify(data).replaceAll('<','\\u003c')}</script>`;
  const attach=html=>html.replace('</head>','<link rel="stylesheet" href="/reflection-v27.css"></head>').replace('</body>',json+'<script src="/reflection-v27.js" defer></script></body>');
  let temple=fs.readFileSync(filename('temple'),'utf8');
  const panel=`<div class="reflection-layout-v27" id="daily"><figure class="reflection-art-v27"><img data-reflection-image src="/assets/reflections-v27/${locale}-00.png" width="1080" height="1350" alt="${esc(data[0].quote)}"></figure><div class="reflection-copy-v27"><span class="eyebrow">A MOMENT TO SHARE</span><h2>${L(['ข้อคิดดี ๆ<br>ที่อยากส่งต่อ','A thought worth<br>passing on.','值得分享的<br>一份思考。'])}</h2><p id="daily-date"></p><blockquote id="daily-reflection" data-reflection-id="0">${esc(data[0].quote)}</blockquote><p id="daily-action">${esc(data[0].action)}</p>${controls}<div class="reflection-personal-v27"><button class="text-link" id="daily-next">${L(['อ่านข้อคิดอีกเรื่อง','Another reflection','再讀一則'])} ↻</button><button class="text-link" id="daily-save">${L(['เก็บข้อคิดนี้','Keep this thought','收藏這則思考'])}</button></div><p id="daily-status" role="status"></p><small>${attribution}</small></div></div>`;
  const pattern=/<div class="v9-temple-grid">[\s\S]*?<figure class="v9-temple-image">[\s\S]*?<\/figure><\/div>/;
  if(!pattern.test(temple))throw Error('Daily reflection layout not found');
  temple=attach(temple.replace(pattern,panel));fs.writeFileSync(filename('temple'),temple);
  const template=fs.readFileSync(filename('stories'),'utf8');
  for(const item of data){
   const code=String(item.id).padStart(2,'0'),route='reflections/'+code+'/';
   const main=`<section class="wrap section reflection-page-v27" data-reflection-fixed="${item.id}"><a class="text-link" href="${prefix}/temple/#daily">← ${L(['ข้อคิดจาก MUJEEN','MUJEEN reflections','MUJEEN 思考'])}</a><div class="reflection-layout-v27"><figure class="reflection-art-v27"><img data-reflection-image src="/assets/reflections-v27/${locale}-${code}.png" width="1080" height="1350" alt="${esc(item.quote)}"></figure><div class="reflection-copy-v27"><span class="eyebrow">A MOMENT TO SHARE</span><h1>${esc(item.quote)}</h1><p>${esc(item.action)}</p>${controls}<small>${attribution}</small><p><a class="text-link" href="${prefix}/greetings/">${L(['สร้างการ์ดอวยพรของคุณ','Create your greeting card','製作你的祝福卡'])} ↗</a></p></div></div></section>`;
   let html=template.replace(/<main id="main">[\s\S]*?<\/main>/,`<main id="main">${main}</main>`).replace(/href="(\/(?:en\/|zh\/)?)stories\/" lang=/g,`href="$1${route}" lang=`);
   const file=filename(route);fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,attach(html));
  }
 }
 console.log('Sharing: 21 reflection pages with matching images, native sharing and Facebook links; greeting choice and display lettering.');
}
