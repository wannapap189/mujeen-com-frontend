(()=>{'use strict';
 const slots=[...document.querySelectorAll('[data-live-module]')];if(!slots.length)return;
 const E=window.MujeenLive,i=document.documentElement.lang==='en'?1:document.documentElement.lang.startsWith('zh')?2:0,L=a=>a[i],locale=['th-TH','en-GB','zh-TW'][i];
 const make=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
 const time=value=>new Intl.DateTimeFormat(locale,{timeZone:E.ZONE,dateStyle:'medium',timeStyle:'short'}).format(value);
 const day=value=>new Intl.DateTimeFormat(locale,{timeZone:E.ZONE,dateStyle:'medium'}).format(value);
 const states=new Map();
 const endpoint={lunar:()=>`https://data.weather.gov.hk/weatherAPI/opendata/lunardate.php?date=${E.dateKey()}`,events:()=> 'https://cloud.culture.tw/frontsite/trans/SearchShowAction.do?method=doFindTypeJ&category=6'};
 async function load(slot){const kind=slot.dataset.liveModule,state=states.get(slot);if(state.busy)return;state.busy=true;const attempt=++state.attempt,requested=E.dateKey(),body=slot.querySelector('[data-live-body]'),status=slot.querySelector('[data-live-status]'),button=slot.querySelector('[data-live-refresh]');button.disabled=true;body.replaceChildren();status.textContent=L(['กำลังตรวจข้อมูลกับต้นทาง…','Checking the source…','正在向來源核對資料…']);
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),12000);
  try{const r=await fetch(endpoint[kind](),{method:'GET',mode:'cors',credentials:'omit',cache:'no-store',signal:controller.signal});if(!r.ok)throw Error('Source HTTP '+r.status);const payload=await r.json(),now=Date.now();if(requested!==E.dateKey(now))throw Error('Date changed during request');const value=kind==='lunar'?E.lunar(payload,requested,now):E.events(payload,now);if(state.attempt!==attempt)return;state.snapshot={date:requested,fetchedAt:now,value};render(slot);}
  catch{state.snapshot=null;body.replaceChildren();status.textContent=L(['ยังยืนยันข้อมูลปัจจุบันจากต้นทางไม่ได้ จึงซ่อนรายการไว้ กรุณาลองใหม่','Current source data could not be verified. Listings are hidden; please try again.','暫時無法確認來源的最新資料，已隱藏列表，請稍後重試。']);}
  finally{clearTimeout(timeout);state.busy=false;state.lastAttempt=Date.now();button.disabled=false;}
 }
 function render(slot){const state=states.get(slot),snapshot=state.snapshot,body=slot.querySelector('[data-live-body]'),status=slot.querySelector('[data-live-status]');body.replaceChildren();if(!E.current(snapshot)){state.snapshot=null;status.textContent=L(['กำลังตรวจข้อมูลปัจจุบัน','Checking current data','正在確認最新資料']);return}
  if(slot.dataset.liveModule==='lunar'){const v=snapshot.value;body.append(make('time',day(new Date(v.date+'T04:00:00Z')),'v15-gregorian'),make('strong',v.lunarDate,'v15-lunar-date'),...(i!==2?[make('p',E.lunarTranslation(v.lunarDate,i),'v18-lunar-translation')]:[]),make('p',L(['ปีจันทรคติและนักษัตรประจำปี','Lunar year and year zodiac','農曆年干支與生肖'])+' · '+v.year),...(i!==2?[make('p',E.zodiacTranslation(v.year,i),'v18-lunar-translation')]:[]),make('small',L(['อ้างอิงวันที่ฮ่องกง–ไต้หวัน (UTC+8)','Hong Kong / Taiwan date (UTC+8)','依香港／臺灣日期（UTC+8）'])))}
  else{const values=snapshot.value.filter(e=>e.end>=Date.now());if(!values.length)body.append(make('p',L(['ขณะนี้ไม่มีรายการที่ตรงหัวข้อและยังไม่หมดกำหนดจากแหล่งนี้','No matching, unexpired listings are currently available from this source.','此來源目前沒有符合主題且尚未結束的活動。']),'v15-empty'));for(const e of values){body.append(window.MujeenEventCards.card(e,i))}}
  status.textContent=L(['ตรวจข้อมูลล่าสุด','Last checked','最近核對'])+' · '+time(snapshot.fetchedAt)+' (UTC+8)';
 }
 for(const slot of slots){states.set(slot,{attempt:0,busy:false,snapshot:null,lastAttempt:0});slot.querySelector('[data-live-refresh]').addEventListener('click',()=>load(slot));load(slot)}
 function tick(){if(document.hidden)return;for(const slot of slots){const s=states.get(slot),expired=s.snapshot&&!E.current(s.snapshot);if(expired){s.snapshot=null;slot.querySelector('[data-live-body]').replaceChildren()}if(!s.busy&&(expired||Date.now()-s.lastAttempt>=E.FRESH_MS))load(slot);else if(s.snapshot&&slot.dataset.liveModule==='events'&&s.snapshot.value.some(e=>e.end<Date.now())){s.snapshot.value=s.snapshot.value.filter(e=>e.end>=Date.now());render(slot)}}}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)return;for(const slot of slots){const s=states.get(slot);if(!E.current(s.snapshot))load(slot);else render(slot)}});window.addEventListener('pageshow',tick);setInterval(tick,30000);
})();
