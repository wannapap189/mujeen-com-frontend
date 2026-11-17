import fs from 'node:fs';
import path from 'node:path';
export function addEbookLanguages(){
 for(const [i,lang]of ['th','en','zh'].entries())for(const book of ['home','work','sihuhata','facai','immortal','workbook']){
  const file=path.join('dist',i?lang:'','library',book,'index.html');
  let html=fs.readFileSync(file,'utf8');
  html=html.replace(/<fieldset class="ebook-languages-v39"[\s\S]*?<\/fieldset>/g,'');
  const labels=['ไทย','English','中文（繁體）'];
  const fields=`<fieldset class="ebook-languages-v39" data-ebook-id="${book}"><legend>${['เลือกภาษาหนังสือ','Choose the book language','選擇書籍語言'][i]}</legend><div>${['th','en','zh-Hant'].map((code,n)=>`<label><input type="radio" name="bookLanguage" value="${code}"${n===i?' checked':''}><span>${labels[n]}</span></label>`).join('')}</div><p data-ebook-edition-status>${['เลือกภาษาเพื่อขอรับฉบับที่ต้องการจากทีมมูจีน','Select the edition you would like to request from the MUJEEN team.','選擇語言，向 MUJEEN 團隊索取所需版本。'][i]}</p><a class="button outline" data-ebook-edition-link hidden>${['เปิดอ่านฉบับนี้','Read this edition','開啟此版本'][i]} ↗</a></fieldset>`;
  html=html.replace(/(<form data-enquiry[^>]*>)/,`$1${fields}`);
  const oldNotes=['เนื้อหา eBook มีทั้งภาษาไทย อังกฤษ และจีนตัวเต็ม เลือกภาษาที่คุณสะดวก แล้วสอบถามการเข้าอ่านกับทีม MUJEEN','The eBook content is available in Thai, English and Traditional Chinese. Choose your preferred language and ask the MUJEEN team about access.','eBook 內容提供泰文、英文與繁體中文。可選擇習慣的語言，向 MUJEEN 團隊查詢閱讀方式。'];
  const newNotes=['เลือกฉบับภาษาไทย อังกฤษ หรือจีนตัวเต็มที่คุณสนใจ แล้วสอบถามการเข้าอ่านกับทีม MUJEEN','Choose the Thai, English or Traditional Chinese edition you are interested in, then ask the MUJEEN team about access.','選擇感興趣的泰文、英文或繁體中文版本，再向 MUJEEN 團隊查詢閱讀方式。'];
  html=html.replaceAll(oldNotes[i],newNotes[i]);
  if(!html.includes('href="/review-v39.css"'))html=html.replace('</head>','<link rel="stylesheet" href="/review-v39.css"></head>');
  if(!html.includes('src="/ebook-languages-v39.js"'))html=html.replace('</head>','<script defer src="/ebook-languages-v39.js"></script></head>');
  fs.writeFileSync(file,html);
 }
 console.log('eBooks: visible language choices on six books in all three site languages.');
}
