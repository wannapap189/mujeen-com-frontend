(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.MujeenLive=api})(typeof globalThis==='object'?globalThis:this,function(){
 'use strict';
 const ZONE='Asia/Hong_Kong',FRESH_MS=15*60*1000;
 const dateKey=(now=Date.now())=>new Intl.DateTimeFormat('en-CA',{timeZone:ZONE,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(now));
 function sourceTime(value,endOfDay=false){
  const m=String(value||'').match(/^(20\d{2})[\/-](\d{2})[\/-](\d{2})(?:[ T](\d{2}):(\d{2})(?::(\d{2}))?)?$/);if(!m)return null;
  const y=+m[1],mo=+m[2],d=+m[3],h=m[4]===undefined?(endOfDay?23:0):+m[4],min=m[5]===undefined?(endOfDay?59:0):+m[5],s=m[6]===undefined?(endOfDay?59:0):+m[6];
  if(mo<1||mo>12||d<1||h>23||min>59||s>59||new Date(Date.UTC(y,mo-1,d)).getUTCDate()!==d)return null;
  return Date.UTC(y,mo-1,d,h-8,min,s);
 }
 function safeLink(value){try{const u=new URL(value);if(u.protocol!=='https:'||u.username||u.password||!u.hostname.includes('.')||/^(?:localhost|127\.|0\.|192\.168\.|10\.|169\.254\.)/.test(u.hostname))return null;return u.href}catch{return null}}
 function plain(value,max=300){return String(value||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim().slice(0,max)}
 const animals={鼠:['ชวด · หนู','Rat'],牛:['ฉลู · วัว','Ox'],虎:['ขาล · เสือ','Tiger'],兔:['เถาะ · กระต่าย','Rabbit'],龍:['มะโรง · มังกร','Dragon'],龍:['มะโรง · มังกร','Dragon'],蛇:['มะเส็ง · งู','Snake'],馬:['มะเมีย · ม้า','Horse'],馬:['มะเมีย · ม้า','Horse'],羊:['มะแม · แพะ','Goat'],猴:['วอก · ลิง','Monkey'],雞:['ระกา · ไก่','Rooster'],雞:['ระกา · ไก่','Rooster'],狗:['จอ · สุนัข','Dog'],豬:['กุน · หมู','Pig'],豬:['กุน · หมู','Pig']};
 function lunarParts(value){
  const m=String(value).match(/^(閏|閏)?(正|十一|十二|十|[一二三四五六七八九]|冬|臘|臘)月(初[一二三四五六七八九十]|十[一二三四五六七八九]|二十|廿[一二三四五六七八九]?|三十)$/);if(!m)return null;
  const digits={'一':1,'二':2,'三':3,'四':4,'五':5,'六':6,'七':7,'八':8,'九':9,'十':10},months={正:1,冬:11,臘:12,臘:12,'十一':11,'十二':12};
  const month=months[m[2]]||digits[m[2]],s=m[3];let day;
  if(s.startsWith('初'))day=digits[s.slice(1)];else if(s==='二十')day=20;else if(s==='三十')day=30;else if(s.startsWith('廿'))day=20+(digits[s.slice(1)]||0);else day=10+digits[s.slice(1)];
  return {month,day,leap:Boolean(m[1])};
 }
 function lunarTranslation(value,locale=0){const p=lunarParts(value);if(!p)return '';return locale===0?`เดือน ${p.month}${p.leap?' (เดือนอธิกมาส)':''} วันที่ ${p.day} ตามปฏิทินจีน`:locale===1?`Day ${p.day}, ${p.leap?'leap ':''}month ${p.month} of the Chinese calendar`:value}
 function zodiacTranslation(value,locale=0){const animal=[...String(value)].reverse().find(c=>animals[c]);return animal?(locale===0?'ปี'+animals[animal][0]:locale===1?'Year of the '+animals[animal][1]:animal):''}
 function lunar(payload,requestedDate,now=Date.now()){
  if(requestedDate!==dateKey(now)||typeof payload?.LunarYear!=='string'||typeof payload?.LunarDate!=='string'||payload.LunarYear.length>40||payload.LunarDate.length>40)throw Error('Invalid or out-of-date lunar response');
  if(!/[年]/.test(payload.LunarYear)||!/[月]/.test(payload.LunarDate))throw Error('Invalid lunar fields');
  return {date:requestedDate,year:plain(payload.LunarYear,40),lunarDate:plain(payload.LunarDate,40)};
 }
 function events(payload,now=Date.now()){
  if(!Array.isArray(payload)||payload.length>10000)throw Error('Invalid event response');
  const found=[],seen=new Set(),horizon=now+90*86400000;
  for(const e of payload){
   if(!e||typeof e!=='object')continue;const id=plain(e.UID,100),title=plain(e.title,240),start=sourceTime(e.startDate),end=sourceTime(e.endDate,true),url=safeLink(e.sourceWebPromote);
   if(!id||seen.has(id)||!title||start===null||end===null||end<start||end<now||start>horizon||!url)continue;
   const searchable=title+' '+plain(e.descriptionFilterHtml,12000);
   if(!/宗教|信仰|民俗|神祇|神明|佛教|佛像|道教|宮廟|廟宇|寺院|寺廟|祭祀|媽祖|關公|觀音|禪宗|香火|神像|王爺|城隍/.test(searchable))continue;
   const sessions=(Array.isArray(e.showInfo)?e.showInfo:[]).map(s=>({start:sourceTime(s.time),end:sourceTime(s.endTime,true),location:plain(s.locationName,140)})).filter(s=>s.start!==null&&s.end!==null&&s.end>=s.start&&s.end>=now&&s.start<=horizon);
   // A record with explicit session dates but no valid remaining session is expired.
   const explicit=(e.showInfo||[]).some?.(s=>s.endTime);
   if(explicit&&!sessions.length)continue;
   sessions.sort((a,b)=>Math.max(a.start,now)-Math.max(b.start,now));const session=sessions[0],actualEnd=session?Math.min(end,session.end):end,actualStart=session?Math.max(start,session.start):start;if(actualEnd<now||actualEnd<actualStart)continue;
   seen.add(id);found.push({id,title,url,start:actualStart,end:actualEnd,location:session?.location||plain(e.showInfo?.[0]?.locationName,140),ongoing:actualStart<=now,source:'Taiwan Ministry of Culture',sourceUpdated:sourceTime(e.editModifyDate)});
  }
  return found.sort((a,b)=>Number(b.ongoing)-Number(a.ongoing)||a.start-b.start||a.title.localeCompare(b.title,'zh-Hant')).slice(0,6);
 }
 function current(snapshot,now=Date.now()){return Boolean(snapshot&&Number.isFinite(snapshot.fetchedAt)&&snapshot.fetchedAt<=now&&now-snapshot.fetchedAt<FRESH_MS&&snapshot.date===dateKey(now))}
 return {ZONE,FRESH_MS,dateKey,sourceTime,safeLink,plain,lunar,lunarParts,lunarTranslation,zodiacTranslation,animals,events,current};
});
