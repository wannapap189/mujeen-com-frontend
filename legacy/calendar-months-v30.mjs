import fs from 'node:fs';
import path from 'node:path';
import {Solar} from 'lunar-javascript';

const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const CTC='https://www.ctc.org.hk/en/festival/';
const SSY='https://www2.siksikyuen.org.hk/en/religious-affairs/wong-tai-sin-belief/calendar-of-religious-events';
const HKT='https://www.discoverhongkong.com/eng/culture/celebrate-with-these-time-honoured-chinese-festivities.html';
const festivals=[
 [1,1,'new-year',['ตรุษจีน','Lunar New Year','農曆新年'],HKT],
 [1,2,'che-kung',['วันแชกง','Che Kung Festival','車公誕'],CTC],
 [1,9,'jade-emperor',['วันประสูติองค์เง็กเซียนฮ่องเต้','Jade Emperor Festival','玉皇大帝誕'],CTC],
 [1,15,'lantern',['เทศกาลหยวนเซียว','Lantern Festival','元宵節'],HKT],
 [1,26,'guanyin-treasury',['วันเปิดคลังเจ้าแม่กวนอิม','Guanyin Treasury Opening','觀音開庫'],CTC],
 [2,2,'earth-god',['วันเทพเจ้าที่ดิน','Earth God Festival','土地誕'],CTC],
 [2,3,'man-cheung',['วันเทพเหวินชาง','Man Cheung Festival','文昌誕'],CTC],
 [2,19,'guanyin-birthday',['วันประสูติเจ้าแม่กวนอิม','Guanyin’s birthday','觀音誕辰'],CTC],
 [3,3,'pak-tai',['วันเทพปักไต','Pak Tai Festival','北帝誕'],CTC],
 [3,18,'sam-tai-tze',['วันซำไท้จื้อ ตามธรรมเนียมฮ่องกง','Sam Tai Tze Festival in Hong Kong','香港三太子誕'],CTC],
 [3,23,'tin-hau',['วันเจ้าแม่ทับทิม (เทียนโหว)','Tin Hau / Mazu Festival','天后誕'],CTC],
 [3,27,'che-kung-spring',['วันแชกง ตามปฏิทินฮ่องกง','Che Kung Festival','車公誕'],CTC],
 [4,8,'tam-kung',['วันเทพทามกง','Tam Kung Festival','譚公誕'],CTC],
 [5,5,'dragon-boat',['เทศกาลไหว้บ๊ะจ่าง','Dragon Boat Festival','端午節'],HKT],
 [6,6,'che-kung-summer',['วันแชกง ตามปฏิทินฮ่องกง','Che Kung Festival','車公誕'],CTC],
 [6,19,'guanyin-enlightenment',['วันบรรลุธรรมเจ้าแม่กวนอิม','Guanyin’s enlightenment day','觀音成道日'],CTC],
 [6,24,'guan-yu',['วันเทพกวนอู','Kwan Tai Festival','關帝誕'],SSY],
 [7,15,'zhongyuan',['วันจงหยวนตามคติเต๋า','Zhongyuan observance','中元節'],SSY],
 [8,15,'mid-autumn',['เทศกาลไหว้พระจันทร์','Mid-Autumn Festival','中秋節'],HKT],
 [8,16,'che-kung-autumn',['วันแชกง ตามปฏิทินฮ่องกง','Che Kung Festival','車公誕'],CTC],
 [8,23,'wong-tai-sin',['วันหว่องไท่ซิน','Wong Tai Sin’s birthday','黃大仙師寶誕'],SSY],
 [9,9,'chung-yeung',['เทศกาลฉงหยาง','Chung Yeung Festival','重陽節'],HKT],
 [9,19,'guanyin-renunciation',['วันออกบวชเจ้าแม่กวนอิม','Guanyin’s renunciation day','觀音出家日'],CTC],
 [10,15,'xiayuan',['วันเซี่ยหยวนตามคติเต๋า','Xiayuan observance','下元節'],SSY],
 [11,19,'guanyin-sea',['วันกวนอิมตามธรรมเนียมฮ่องกง','Guanyin observance in Hong Kong','香港觀音誕'],CTC]
];
const solarFestivals={
 '清明':['qingming',['เช็งเม้ง','Ching Ming','清明'],HKT],
 '冬至':['winter-solstice',['เทศกาลตงจื้อ','Winter Solstice','冬至'],HKT],
 '惊蛰':['jingzhe',['วันจิงเจ๋อ','Insects Waken','驚蟄'],CTC]
};
const pad=n=>String(n).padStart(2,'0');
export function calendarDataset(){
 const thai=JSON.parse(fs.readFileSync('calendar-data-v30/thai-observance.json','utf8'));
 const months=[];
 for(const year of [2026,2027]){
  const observed=new Map(thai.years[year].dates.map(d=>[d.date,d]));
  const hko=new Map(fs.readFileSync('calendar-data-v30/hko-'+year+'.txt','utf8').split(/\r?\n/).flatMap(line=>{
   const m=line.match(/^(\d{4})\/(\d+)\/(\d+)\s+(.+?)\s{2,}/);
   return m?[[`${m[1]}-${pad(m[2])}-${pad(m[3])}`,/Lunar Month/.test(m[4])?1:+m[4]]]:[];
  }));
  for(let month=1;month<=12;month++){
   const days=[];
   for(let day=1;day<=new Date(Date.UTC(year,month,0)).getUTCDate();day++){
    const date=`${year}-${pad(month)}-${pad(day)}`,l=Solar.fromYmdHms(year,month,day,12,0,0).getLunar();
    if(hko.get(date)!==l.getDay())throw Error('Lunar conversion differs from HKO: '+date);
    const events=[];
    if([1,15].includes(l.getDay()))events.push({id:'chinese-'+date,kind:'chinese',names:l.getDay()===1?['วันพระจีน · ชิวอิก','Chinese observance · day 1','初一禮佛日']:['วันพระจีน · จับโหงว','Chinese observance · day 15','十五禮佛日'],source:'https://www.fgs.org.tw/branch/aboutus02?BrID=D51205'});
    const t=observed.get(date);if(t)events.push({id:'thai-'+date,kind:'thai',names:['วันพระไทย · '+t.note,'Thai observance · '+({waxing:'waxing',full:'full moon',waning:'waning',new:'new moon'}[t.phase])+(t.phase==='waxing'||t.phase==='waning'?' day '+t.lunarDay:''),'泰國佛教布薩日 · '+({waxing:'上半月',full:'望日',waning:'下半月',new:'晦日'}[t.phase])+(t.phase==='waxing'||t.phase==='waning'?'第'+t.lunarDay+'日':'')],source:thai.sources.find(s=>s.id===t.sourceId).url,phase:t.phase,lunarDay:t.lunarDay});
    for(const [m,d,id,names,source]of festivals)if(l.getMonth()===m&&l.getDay()===d)events.push({id:id+'-'+date,kind:'festivals',names,source});
    const term=solarFestivals[l.getJieQi()];if(term)events.push({id:term[0]+'-'+date,kind:'festivals',names:term[1],source:term[2]});
    days.push({date,day,weekDay:new Date(date+'T12:00:00Z').getUTCDay(),lunar:{month:l.getMonth(),day:l.getDay(),label:l.getMonthInChinese()+'月'+l.getDayInChinese()},events});
   }
   months.push({year,month,days});
  }
 }
 return {version:30,checkedAt:thai.checkedAt,coverage:{from:'2026-01-01',through:'2027-12-31'},months};
}
export function addMonthlyCalendar(){
 const data=calendarDataset();fs.writeFileSync('dist/calendar-v30.json',JSON.stringify(data));
 const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Bangkok',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 const current=data.months.find(m=>today.startsWith(`${m.year}-${pad(m.month)}`))||data.months.at(-1);
 for(const [i,lang] of ['th','en','zh'].entries()){
  const L=a=>a[i],prefix=i?'/'+lang:'',file=r=>path.join('dist',prefix,r,'index.html');
  const template=fs.readFileSync(file('stories'),'utf8');
  const locale=['th-TH','en-GB','zh-Hant'][i];
  const monthName=(y,m)=>new Intl.DateTimeFormat(locale,{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(Date.UTC(y,m-1,1)));
  const category=[['all',L(['ทั้งหมด','All dates','全部'])],['chinese',L(['วันพระจีน','Chinese observances','初一・十五'])],['thai',L(['วันพระไทย','Thai observances','泰國布薩日'])],['festivals',L(['เทศกาลจีน','Chinese festivals','華人節日'])]];
  const sourceBox=`<details class="calendar-sources-v30"><summary>${L(['แหล่งข้อมูลและวิธีอ่านปฏิทิน','Sources and calendar traditions','來源與曆法說明'])}</summary><p>${L(['วันที่จีนเทียบกับตารางหอดูดาวฮ่องกง (UTC+8) วันชิวอิกและจับโหงวเป็นวันที่ 1 และ 15 ของเดือนจีน ซึ่งมีธรรมเนียมไหว้และประกอบศาสนกิจ เช่นที่วัดในเครือฝอกวงซาน ไต้หวัน ส่วนวันพระไทยใช้ปฏิทินตามธรรมเนียมไทยที่เผยแพร่โดยแหล่งต่างประเทศ จึงอาจไม่ตรงกับวันจีน','Chinese dates are checked against Hong Kong Observatory tables (UTC+8). The 1st and 15th are regular worship days in traditions including Fo Guang Shan in Taiwan. Thai observances follow a separate Thai-tradition calendar published overseas, so the dates can differ.','中國農曆日期已與香港天文台表格（UTC+8）核對。初一及十五是佛光山等傳統的定期禮佛日。泰國布薩日另依海外機構發布的泰國傳統曆法，兩者日期可能不同。'])}</p><p>${L(['เทศกาลเป็นวันตามคติปฏิทิน ไม่ใช่การยืนยันว่าทุกวัดจัดงานวันนั้น รอบพิธีของแต่ละแห่งอาจเลื่อน เช่นซิกซิกหยวนระบุบางพิธีย้ายก่อนหนึ่งวัน ควรดูประกาศผู้จัดก่อนเดินทาง','Festival dates describe calendar traditions. A temple’s ceremony may take place on another date; Sik Sik Yuen, for example, moves some observances a day earlier. Check the organiser’s current notice when planning a visit.','節日標示傳統曆日，不代表每間廟宇當日均舉辦儀式；例如嗇色園會把部分科儀提前一天。參訪前請核對主辦方現行公告。'])}</p><p>${L(['วันพระไทยปี 2569 เทียบกับ Metta Forest Monastery สหรัฐอเมริกาและ Forest Sangha ส่วนปี 2570 ตรวจจาก CSV และ PDF ของแหล่ง Forest Sangha / Splendid Moons เดียวกัน ครอบคลุมถึงธันวาคม 2570','Thai dates for 2026 were checked against Metta Forest Monastery, USA, and Forest Sangha. For 2027, the CSV and PDF were checked within the same Forest Sangha / Splendid Moons source family. Coverage ends in December 2027.','2026年泰國布薩日已核對美國 Metta Forest Monastery 與 Forest Sangha；2027年則核對同屬 Forest Sangha／Splendid Moons 的 CSV 及 PDF。資料涵蓋至2027年12月。'])}</p><ul><li><a href="https://www.hko.gov.hk/en/gts/time/conversion1_text.htm" target="_blank" rel="noopener">${L(['หอดูดาวฮ่องกง (香港天文台)','Hong Kong Observatory','香港天文台'])} ↗</a></li><li><a href="${CTC}" target="_blank" rel="noopener">Chinese Temples Committee · 香港華人廟宇委員會 ↗</a></li><li><a href="${SSY}" target="_blank" rel="noopener">Sik Sik Yuen · 嗇色園 ↗</a></li><li><a href="${HKT}" target="_blank" rel="noopener">Hong Kong Tourism Board · 香港旅遊發展局 ↗</a></li><li><a href="https://www.fgs.org.tw/branch/aboutus02?BrID=D51205" target="_blank" rel="noopener">Fo Guang Shan · 佛光山 ↗</a></li><li><a href="https://www.watmetta.org/events/" target="_blank" rel="noopener">Metta Forest Monastery · USA ↗</a></li><li><a href="https://www.forestsangha.org/website-moon-dates" target="_blank" rel="noopener">Forest Sangha ↗</a> · <a href="https://splendidmoons.github.io/downloads/" target="_blank" rel="noopener">Splendid Moons ↗</a></li></ul><p>${L(['ตรวจแหล่งข้อมูล 17 พฤศจิกายน 2569 · รายการวันประจำปี ไม่ใช่ข้อมูลถ่ายทอดสด','Sources checked 17 November 2026 · Annual calendar dates','來源核對於2026年11月17日 · 年度曆日資料'])}</p></details>`;
  const tabs=kind=>`<nav class="calendar-tabs-v30" aria-label="${L(['ประเภทวันสำคัญ','Calendar category','日期類型'])}">${category.map(([k,v])=>`<a href="${prefix}/calendar/${k==='all'?'':k+'/'}" ${kind===k?'aria-current="page"':''}>${v}</a>`).join('')}</nav>`;
  const monthLinks=kind=>`<div class="calendar-month-index-v30">${[2026,2027].map(y=>`<section><h2>${i===0?y+543:y}</h2><div>${data.months.filter(m=>m.year===y).map(m=>`<a href="${prefix}/calendar/${y}/${pad(m.month)}/${kind==='all'?'':'?view='+kind}">${new Intl.DateTimeFormat(locale,{month:'long',timeZone:'UTC'}).format(new Date(Date.UTC(y,m.month-1,1)))}</a>`).join('')}</div></section>`).join('')}</div>`;
  const write=(route,main)=>{let h=template.replace(/<main id="main">[\s\S]*?<\/main>/,`<main id="main">${main}</main>`).replace(/href="(\/(?:en\/|zh\/)?)stories\/" lang=/g,`href="$1${route}" lang=`);h=h.replace('</head>','<link rel="stylesheet" href="/calendar-v30.css"></head>').replace('</body>','<script src="/calendar-v30.js" defer></script></body>');fs.mkdirSync(path.dirname(file(route)),{recursive:true});fs.writeFileSync(file(route),h);};
  for(const [kind,label] of category){
   const title=kind==='all'?L(['ปฏิทินวันพระจีน วันพระไทย<br>และเทศกาลที่อยากเตรียมตัวไว้','Chinese & Thai observances.<br>A calendar worth keeping.','初一十五、泰國布薩日<br>與值得記下的節日。']):label+' · '+L(['ปฏิทินรายเดือน','monthly calendar','每月曆日']);
   const intro={all:L(['เลือกเดือน แล้วดูวันไหว้ วันพระ และเทศกาลสำคัญไว้ล่วงหน้า แต่ละธรรมเนียมมีปฏิทินของตัวเอง เราจึงแสดงให้เลือกดูได้ชัดเจน','Pick a month to plan ahead for worship days and festivals. Each tradition keeps its own calendar, with clearly labelled dates.','選擇月份，提前查看禮佛、布薩與節日。不同傳統各有曆法，這裡分別標示，方便規劃。']),chinese:L(['ชิวอิก (初一) และจับโหงว (十五) ตรงกับวันที่ 1 และ 15 ของเดือนจีน เลือกเดือนเพื่อดูวันที่สากล พร้อมคำอ่านไทย','Chuyi (初一) and Shiwu (十五) are the 1st and 15th of the Chinese lunar month. Choose a month to see their Gregorian dates.','初一與十五是農曆每月第一及第十五日。選擇月份，查看對應公曆日期。']),thai:L(['ดูวันพระตามธรรมเนียมไทย ทั้งขึ้นและแรม จากปฏิทินที่เผยแพร่โดย Metta Forest Monastery และเครือ Forest Sangha','See waxing and waning observance days in the Thai tradition, using calendars published by Metta Forest Monastery and the Forest Sangha calendar network.','依 Metta Forest Monastery 與 Forest Sangha 曆法資料，查看泰國傳統上下半月的布薩日。']),festivals:L(['ตรุษจีน วันกวนอิม วันแชกง ไหว้พระจันทร์ และวันสำคัญอื่น ๆ ตามข้อมูลฮ่องกง อ่านชื่อจีนคู่คำแปลไทยก่อนเตรียมการไหว้หรือวางแผนเดินทาง','Find Lunar New Year, Guanyin and Che Kung observances, Mid-Autumn and other dates in Hong Kong traditions before planning a visit.','查看香港傳統中的農曆新年、觀音誕、車公誕、中秋等日期，再安排參拜或行程。'])}[kind];
   const route='calendar/'+(kind==='all'?'':kind+'/');
   write(route,`<section class="wrap calendar-page-v30"><header><span class="eyebrow">MUJEEN · DAYS TO REMEMBER</span><h1>${title}</h1><p>${intro}</p></header>${tabs(kind)}<a class="button calendar-current-v30" data-calendar-current="${kind}" href="${prefix}/calendar/${current.year}/${pad(current.month)}/${kind==='all'?'':'?view='+kind}">${L(['ดูเดือนนี้','This month','查看本月'])} ↗</a>${monthLinks(kind)}${sourceBox}</section>`);
  }
  for(const [idx,m]of data.months.entries()){
   const name=monthName(m.year,m.month),events=m.days.flatMap(d=>d.events.map(e=>({...e,date:d.date,lunar:d.lunar,day:d.day})));
   const labels=category.map(([kind,label])=>`<button type="button" data-calendar-filter="${kind}" aria-pressed="${kind==='all'}">${label}</button>`).join('');
   const weekday=Array.from({length:7},(_,n)=>new Intl.DateTimeFormat(locale,{weekday:'short',timeZone:'UTC'}).format(new Date(Date.UTC(2026,10,1+n))));
   let cells=Array.from({length:m.days[0].weekDay},()=>'<td class="calendar-blank-v30"></td>');
   for(const d of m.days)cells.push(`<td data-calendar-day="${d.date}" data-event-kinds="${[...new Set(d.events.map(e=>e.kind))].join(' ')}">${d.events.length?`<a href="#day-${d.date}" aria-label="${esc(d.day+' '+name+' · '+d.events.map(e=>e.names[i]).join(', '))}">`:'<span>'}<b>${d.day}</b><small>${d.lunar.label}</small><span class="calendar-dots-v30">${[...new Set(d.events.map(e=>e.kind))].map(k=>`<i class="calendar-dot-${k}" data-dot-kind="${k}" aria-hidden="true"></i>`).join('')}</span>${d.events.length?'</a>':'</span>'}</td>`);
   while(cells.length%7)cells.push('<td class="calendar-blank-v30"></td>');
   const calendar=`<table class="calendar-grid-v30"><caption>${name} · ${L(['วันที่เล็กในช่องเป็นปฏิทินจีน','Small labels show Chinese lunar dates','小字顯示中國農曆日期'])}</caption><thead><tr>${weekday.map(w=>`<th scope="col">${w}</th>`).join('')}</tr></thead><tbody>${Array.from({length:cells.length/7},(_,n)=>'<tr>'+cells.slice(n*7,n*7+7).join('')+'</tr>').join('')}</tbody></table>`;
   const eventList=m.days.filter(d=>d.events.length).map(d=>`<section class="calendar-day-events-v30" id="day-${d.date}" data-event-group><h3><time datetime="${d.date}">${d.day} ${name}</time></h3>${d.events.map(e=>`<article data-event-kind="${e.kind}"><span class="calendar-kind-${e.kind}">${category.find(c=>c[0]===e.kind)[1]}</span><h4>${esc(e.names[i])}</h4>${i!==2&&e.kind!=='thai'?`<p class="calendar-original-v30" lang="zh-Hant">${esc(e.names[2])}</p>`:''}<p>${e.kind==='thai'?L(['วันพระตามธรรมเนียมไทย','Thai-tradition observance','泰國傳統布薩日']):L([`เดือนจีน ${Math.abs(d.lunar.month)} วันที่ ${d.lunar.day}${d.lunar.month<0?' (เดือนอธิกมาส)':''}`,`Chinese lunar month ${Math.abs(d.lunar.month)}, day ${d.lunar.day}${d.lunar.month<0?' (leap month)':''}`,d.lunar.label])}</p><a class="text-link" href="${e.source}" target="_blank" rel="noopener">${L(['อ่านข้อมูลต้นทาง','Source details','查看來源'])} ↗</a></article>`).join('')}</section>`).join('');
   const nav=`<nav class="calendar-month-nav-v30" aria-label="${L(['เปลี่ยนเดือน','Change month','切換月份'])}">${idx>0?`<a href="${prefix}/calendar/${data.months[idx-1].year}/${pad(data.months[idx-1].month)}/" data-calendar-neighbour>← ${monthName(data.months[idx-1].year,data.months[idx-1].month)}</a>`:'<span></span>'}<a href="${prefix}/calendar/">${L(['เลือกเดือนและปี','Choose month & year','選擇年月'])}</a>${idx<data.months.length-1?`<a href="${prefix}/calendar/${data.months[idx+1].year}/${pad(data.months[idx+1].month)}/" data-calendar-neighbour>${monthName(data.months[idx+1].year,data.months[idx+1].month)} →</a>`:'<span></span>'}</nav>`;
   write(`calendar/${m.year}/${pad(m.month)}/`,`<section class="wrap calendar-page-v30" data-calendar-month="${m.year}-${pad(m.month)}"><header><span class="eyebrow">MUJEEN · MONTHLY CALENDAR</span><h1>${L(['ปฏิทินวันพระและเทศกาล','Observances & festivals','禮佛日與節日'])}<br><em>${name}</em></h1><p>${L(['วันพระจีน วันพระไทย และวันสำคัญตามคติจีน เลือกประเภทที่สนใจ แล้วกดวันที่เพื่ออ่านรายละเอียด','Chinese worship days, Thai observances and Chinese festival dates. Choose a category, then select a date to read more.','初一十五、泰國布薩日與華人節日。先選類別，再點日期查看詳情。'])}</p><p data-calendar-period></p></header>${nav}<div class="calendar-tabs-v30" role="group" aria-label="${L(['กรองประเภทวัน','Filter dates','篩選日期'])}">${labels}</div><div class="calendar-layout-v30"><div>${calendar}<p class="calendar-legend-v30">${category.slice(1).map(([k,l])=>`<span><i class="calendar-dot-${k}"></i>${l}</span>`).join('')}</p></div><div class="calendar-events-v30" aria-live="polite"><h2>${L(['วันสำคัญเดือนนี้','Dates this month','本月重要日期'])}</h2><p data-calendar-empty hidden>${L(['ไม่มีวันในหมวดนี้ตามรายการอ้างอิงของเดือนที่เลือก','No dates in this category in the selected month’s source list.','所選月份的來源清單沒有此類日期。'])}</p>${eventList}</div></div>${sourceBox}<section class="calendar-next-v30"><h2>${L(['เก็บวันไว้ แล้วเลือกที่หมาย','Save the date. Find your destination.','記下日期，再選目的地。'])}</h2><p>${L(['อ่านเรื่องราวและวิธีไหว้ก่อนเดินทาง หรือให้ MUJEEN ช่วยสอบถามการเยี่ยมวิหารเซียนมันตระสยาม','Read the stories and customs before travelling, or ask MUJEEN about visiting Muntra Siam temple.','行前先讀故事與參拜習俗，或向 MUJEEN 查詢 Muntra Siam 仙殿參訪。'])}</p><div class="button-row"><a class="button" href="${prefix}/journeys/muntra-siam/">${L(['รู้จักวิหารเซียนมันตระสยาม','Discover Muntra Siam temple','認識 Muntra Siam 仙殿'])} ↗</a><a class="text-link" href="${prefix}/journeys/thailand/">${L(['เส้นทางศรัทธาในไทย','Thailand journeys','泰國信仰之旅'])} ↗</a></div></section></section>`);
   if(!events.length)throw Error('Unexpected empty month '+m.year+'-'+m.month);
  }
  const home=file('');let h=fs.readFileSync(home,'utf8');const jump=`<section class="wrap calendar-home-links-v30"><div><span class="eyebrow">PLAN YOUR MONTH</span><h2>${L(['วันสำคัญที่อยากเตรียมตัวไว้','A month of meaningful dates.','提前記下重要日子。'])}</h2></div><nav>${category.slice(1).map(([k,l])=>`<a class="button outline" href="${prefix}/calendar/${k}/">${l} ↗</a>`).join('')}</nav></section>`;
  h=h.replace('<section class="wrap v15-live-home',jump+'<section class="wrap v15-live-home').replace('</head>','<link rel="stylesheet" href="/calendar-v30.css"></head>');fs.writeFileSync(home,h);
 }
 console.log('Monthly calendar: 24 months × 3 languages, four index views; 730 HKO date checks, 99 Thai observance dates.');
}
