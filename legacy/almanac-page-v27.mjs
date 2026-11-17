import fs from 'node:fs';
export function almanacPanel(i){
 const L=a=>a[i];
 return `<article class="v18-almanac almanac-v27" data-almanac id="almanac"><header><span class="eyebrow">DAILY CONNECTIONS · 通勝</span><h2>${L(['วันนี้นักษัตรไหน<br>สัมพันธ์กับคุณ','Find your connection<br>with today.','看看今天<br>與你的生肖關係。'])}</h2><p data-almanac-date></p></header><div data-almanac-body></div><p class="almanac-context-v27">${L(['อ่านความสัมพันธ์กับนักษัตรประจำวัน ไม่ใช่การตัดสินว่าคนสองคนเข้ากันได้หรือไม่ได้','Read your relationship to the day’s sign, rather than judging whether two people are compatible.','這裡看的是生肖與日支的關係，並非判定兩個人是否相配。'])}</p><details><summary>${L(['ที่มาและวิธีอ่านคำแนะนำ','Sources & how to read this','來源與閱讀方式'])}</summary><p>${L(['สำรวจความหมายของแต่ละวันผ่านปฏิทินจีน ทั้งกิจกรรม宜／忌และความสัมพันธ์ระหว่างนักษัตร โดยอ้างอิงวันที่ฮ่องกง–ไต้หวัน (UTC+8) และปรับข้อมูลเมื่อเข้าสู่วันใหม่','Explore the day through the Chinese almanac: 宜／忌 activities and traditional zodiac relationships. The calendar follows Hong Kong–Taiwan time (UTC+8) and updates as a new day begins.','透過中國曆書認識每天的寓意，包括宜／忌活動與傳統生肖關係。日期採香港／臺灣時間（UTC+8），並於跨日後更新。'])}</p><p>${L(['MUJEEN เรียบเรียงคำอ่านจากคติปฏิทินจีน เพื่อประกอบการวางแผนควบคู่กับบริบทและความพร้อมของคุณ ไม่ใช่คำพยากรณ์เฉพาะบุคคล ข้อมูลจันทรคติจากหอดูดาวฮ่องกงแสดงแยกจากคำแนะนำ โดยหลักคำนวณและตารางความสัมพันธ์ระบุไว้ในแหล่งอ้างอิงด้านล่าง','MUJEEN’s interpretations offer cultural context for planning, alongside your circumstances and practical readiness. They are not a personalised forecast. Hong Kong Observatory lunar data is shown separately from the guidance; calculation methods and relationship tables are credited below.','MUJEEN 依傳統曆法整理簡短解讀，供你配合自身情況與實際準備規劃一天，並非個人命理預測。香港天文台的農曆資料與曆書提示分開呈現；計算方式及生肖關係表的來源列於下方。'])}</p><a class="text-link" href="https://github.com/6tail/lunar-javascript" target="_blank" rel="noopener">lunar-javascript · 1.7.8 · MIT ↗</a><a class="text-link" href="https://zh.wikisource.org/wiki/欽定協紀辨方書_(四庫全書本)/卷01" target="_blank" rel="noopener">${L(['ตาราง六合／三合 · 協紀辨方書 เล่ม 1','六合 / 三合 tables · Xie Ji Bian Fang Shu, vol. 1','六合／三合 ·《協紀辨方書》卷一'])} ↗</a></details></article>`;
}
export function enhanceCalendar(){
 for(const [i,prefix] of ['','en/','zh/'].entries()){
  const file='dist/'+prefix+'index.html';let h=fs.readFileSync(file,'utf8');
  if(!h.includes('id="almanac"')||!h.includes('class="wrap v15-live-home"'))throw Error('Calendar insertion point is missing');
  h=h.replace(/<section class="wrap section" id="almanac">[\s\S]*?<\/section>/,'');
  h=h.replace(/<section class="wrap v15-live-home">([\s\S]*?)<\/section>/,(_,content)=>`<section class="wrap v15-live-home almanac-layout-v27" id="chinese-calendar"><div class="almanac-aside-v27">${content}</div>${almanacPanel(i)}</section>`);
  h=h.replace('<script defer src="/almanac-v18.js"></script>','<script defer src="/almanac-engine-v27.js"></script><script defer src="/almanac-v27.js"></script>');
  h=h.replace('</head>','<link rel="stylesheet" href="/almanac-v27.css"></head>');
  fs.writeFileSync(file,h);
 }
 console.log('V27: calendar date, daily zodiac relationships and birth-sign reading in one section.');
}
