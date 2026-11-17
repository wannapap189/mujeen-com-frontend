import fs from 'node:fs';
import path from 'node:path';

// Find the whole section, including the nested activity sections in the almanac.
function sectionRange(html, marker) {
 const at=html.indexOf(marker);if(at<0)throw Error('Missing calendar section: '+marker);
 const start=html.lastIndexOf('<section',at),tags=/<\/?section\b[^>]*>/g;tags.lastIndex=start;
 let depth=0;
 for(let m;(m=tags.exec(html));){depth+=m[0].startsWith('</')?-1:1;if(depth===0)return [start,tags.lastIndex];}
 throw Error('Unclosed calendar section');
}
export function simplifyHomeCalendar(){
 for(const [i,lang]of ['th','en','zh'].entries()){
  const L=a=>a[i],prefix=i?'/'+lang:'',file=r=>path.join('dist',prefix,r,'index.html');
  let home=fs.readFileSync(file(''),'utf8');
  const [start,end]=sectionRange(home,'class="wrap v15-live-home');
  let calendar=home.slice(start,end).replace('id="chinese-calendar"','id="daily-calendar"');
  const lunar=calendar.match(/<article class="v15-live compact" data-live-module="lunar">[\s\S]*?<\/article>/)?.[0];
  if(!lunar)throw Error('Missing Hong Kong Observatory date card');
  // Explain the distinction visibly; technical source details remain expandable.
  const note=L(['MUJEEN เรียบเรียงคำอ่านจากคติปฏิทินจีน เพื่อประกอบการวางแผนควบคู่กับบริบทและความพร้อมของคุณ ไม่ใช่คำพยากรณ์เฉพาะบุคคล ข้อมูลจันทรคติจากหอดูดาวฮ่องกงแสดงแยกจากคำแนะนำ โดยหลักคำนวณและตารางความสัมพันธ์ระบุไว้ในแหล่งอ้างอิงด้านล่าง','MUJEEN’s interpretations offer cultural context for planning, alongside your circumstances and practical readiness. They are not a personalised forecast. Hong Kong Observatory lunar data is shown separately from the guidance; calculation methods and relationship tables are credited below.','MUJEEN 依傳統曆法整理簡短解讀，供你配合自身情況與實際準備規劃一天，並非個人命理預測。香港天文台的農曆資料與曆書提示分開呈現；計算方式及生肖關係表的來源列於下方。']);
  calendar=calendar.replace('<p>'+note+'</p>','').replace('<details>',`<section class="almanac-explainer-v31" aria-labelledby="calendar-reading-note"><h3 id="calendar-reading-note">${L(['ข้อมูลนี้บอกอะไร และใช้อย่างไร','What this tells you, and how to use it','這些資料告訴你甚麼，如何使用？'])}</h3><p>${note}</p></section><details>`);
  const monthlyLinks=`<nav class="calendar-shortcuts-v31" aria-label="${L(['เลือกปฏิทินรายเดือน','Monthly calendars','每月曆日'])}">${[['chinese',L(['วันพระจีน','Chinese observances','初一・十五'])],['thai',L(['วันพระไทย','Thai observances','泰國布薩日'])],['festivals',L(['เทศกาลจีน','Chinese festivals','華人節日'])]].map(([id,label])=>`<a class="button outline" href="${prefix}/calendar/${id}/">${label} ↗</a>`).join('')}</nav>`;
  const title=L(['ปฏิทินจีนและนักษัตรวันนี้','Today’s Chinese almanac & zodiac','今日中國曆書與生肖']);
  const intro=L(['ดูนักษัตรประจำวัน ความสัมพันธ์ตามคติจีน และกิจกรรมที่เหมาะหรือควรเลี่ยง พร้อมวันที่จันทรคติและแหล่งอ้างอิงที่เปิดอ่านได้','Explore the day’s zodiac, traditional relationships and suggested or avoided activities, alongside the lunar date and readable sources.','查看每日生肖、傳統生肖關係、宜忌活動，以及農曆日期和可閱讀的來源。']);
  const template=fs.readFileSync(file('stories'),'utf8');
  const main=`<section class="wrap calendar-today-header-v31"><span class="eyebrow">MUJEEN · CHINESE ALMANAC</span><h1>${title}</h1><p>${intro}</p><div class="calendar-month-heading-v31"><h2>${L(['เลือกดูวันพระและเทศกาลแต่ละเดือน','Browse monthly observances & festivals','按月查看禮佛日與節日'])}</h2>${monthlyLinks}</div></section>${calendar}`;
  let page=template.replace(/<main id="main">[\s\S]*?<\/main>/,`<main id="main">${main}</main>`).replace(/href="(\/(?:en\/|zh\/)?)stories\/" lang=/g,'href="$1calendar/today/" lang=');
  page=page.replace('</head>','<link rel="stylesheet" href="/almanac-v27.css"><link rel="stylesheet" href="/calendar-home-v31.css"></head>').replace('</body>','<script defer src="/vendor/lunar-1.7.8.js"></script><script defer src="/almanac-engine-v27.js"></script><script defer src="/almanac-v27.js"></script></body>');
  fs.mkdirSync(path.dirname(file('calendar/today')),{recursive:true});fs.writeFileSync(file('calendar/today'),page);
  const teaser=`<section class="wrap calendar-teaser-v31" id="chinese-calendar"><div class="calendar-teaser-date-v31">${lunar}</div><div class="calendar-teaser-reading-v31"><span class="eyebrow">A LITTLE PLAN FOR TODAY</span><h2>${L(['อ่านคำแนะนำวันนี้<br>เลือกวันสำคัญของคุณ','Read the day.<br>Plan for meaningful dates.','閱讀今日提示，<br>記下重要日子。'])}</h2><p>${L(['ดูนักษัตรประจำวัน คำแนะนำตามคติจีน หรือเลือกดูวันพระและเทศกาลล่วงหน้า','Read today’s zodiac and traditional guidance, or plan ahead for observances and festivals.','閱讀每日生肖與傳統提示，或提前查看禮佛日及節日。'])}</p><a class="button" href="${prefix}/calendar/today/">${L(['ดูปฏิทินจีนและนักษัตรวันนี้','Open today’s almanac','查看今日曆書與生肖'])} ↗</a><div class="calendar-teaser-month-v31"><h3>${L(['เลือกปฏิทินรายเดือน','Choose a monthly calendar','選擇每月曆日'])}</h3><p>${L(['เลือกเดือนที่สนใจ แล้วดูวันไหว้และวันสำคัญ','Choose a month to see worship days and important dates.','選擇月份，查看禮佛及重要日期。'])}</p>${monthlyLinks}</div></div></section>`;
  home=home.slice(0,start)+teaser+home.slice(end);
  const old=sectionRange(home,'class="wrap calendar-home-links-v30');home=home.slice(0,old[0])+home.slice(old[1]);
  // Keep the temple prominent and retain a separate way to explore the wider world.
  const temple=sectionRange(home,'class="wrap temple-feature-v28');
  const templeFeature=home.slice(temple[0],temple[1]);
  home=home.slice(0,temple[0])+home.slice(temple[1]);
  home=home.replace('<section class="wrap calendar-teaser-v31"',templeFeature+'<section class="wrap calendar-teaser-v31"');
  const discovery=sectionRange(home,'class="wrap section discover-teaser');
  const invitation=`<section class="wrap discovery-invitation-v32"><div><span class="eyebrow">A WORLD OF FAITH &amp; CULTURE</span><h2>${L(['เรื่องราวพาคุณไปไกลกว่าเดิม','Let curiosity take you further.','讓好奇心帶你走得更遠。'])}</h2><p>${L(['รู้จักสถานที่ขอพร ศิลปะ และธรรมเนียมที่น่าสนใจ ทั้งในประเทศไทยและรอบโลก พร้อมเรื่องควรรู้ก่อนออกเดินทาง','Discover sacred places, art and traditions in Thailand and around the world, with useful stories to read before you travel.','認識泰國與世界各地的祈福場所、藝術及文化習俗，出發前先讀懂其中故事。'])}</p></div><nav aria-label="${L(['สำรวจสถานที่และกิจกรรม','Explore places and events','探索地點與活動'])}"><a class="button" href="${prefix}/journeys/thailand/">${L(['สถานที่มูในไทย','Places in Thailand','泰國祈福之地'])} ↗</a><a class="button outline" href="${prefix}/journeys/world/">${L(['เส้นทางศรัทธารอบโลก','Journeys around the world','世界信仰之旅'])} ↗</a><a class="text-link" href="${prefix}/discover/#events">${L(['สำรวจกิจกรรมและนิทรรศการ','Explore events and exhibitions','探索活動與展覽'])} ↗</a></nav></section>`;
  home=home.slice(0,discovery[0])+invitation+home.slice(discovery[1]);
  home=home.replace(/<script[^>]*src="\/(?:vendor\/lunar-1\.7\.8|almanac-engine-v27|almanac-v27)\.js(?:\?[^"<>]*)?"[^>]*><\/script>/g,'').replace('</head>','<link rel="stylesheet" href="/calendar-home-v31.css"></head>');
  fs.writeFileSync(file(''),home);
 }
 console.log('Calendar: compact homepage, dedicated daily reading and visible context in three languages.');
}
