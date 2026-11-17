(()=>{
 'use strict';
 const root=document.querySelector('[data-calendar-month]'),locale=document.documentElement.lang,idx=locale.startsWith('zh')?2:locale.startsWith('en')?1:0;
 const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Bangkok',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()),month=today.slice(0,7);
 document.querySelectorAll('[data-calendar-current]').forEach(a=>{if(!/^(2026|2027)-/.test(today)){a.hidden=true;return;}const p=idx===1?'/en':idx===2?'/zh':'';a.href=p+'/calendar/'+month.replace('-','/')+'/'+(a.dataset.calendarCurrent==='all'?'':'?view='+a.dataset.calendarCurrent);});
 if(!root)return;
 const period=root.querySelector('[data-calendar-period]');period.textContent=root.dataset.calendarMonth<month?['ปฏิทินเดือนที่ผ่านมา','Past calendar month','歷史月份'][idx]:root.dataset.calendarMonth===month?['เดือนปัจจุบัน','Current month','本月'][idx]:['ปฏิทินล่วงหน้า','Upcoming month','未來月份'][idx];
 root.querySelectorAll('[data-calendar-day]').forEach(d=>{if(d.dataset.calendarDay===today){d.classList.add('calendar-today-v30');d.querySelector('a,span')?.setAttribute('aria-current','date');}});
 const allowed=['all','chinese','thai','festivals'];
 function filter(kind,update){
  if(!allowed.includes(kind))kind='all';
  root.querySelectorAll('[data-calendar-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.calendarFilter===kind)));
  root.querySelectorAll('[data-event-kind]').forEach(e=>{e.hidden=kind!=='all'&&e.dataset.eventKind!==kind;});
  root.querySelectorAll('[data-event-group]').forEach(e=>{e.hidden=![...e.querySelectorAll('[data-event-kind]')].some(c=>!c.hidden);});
  root.querySelectorAll('[data-dot-kind]').forEach(e=>{e.hidden=kind!=='all'&&e.dataset.dotKind!==kind;});
  root.querySelectorAll('[data-calendar-day]').forEach(e=>{const active=kind==='all'||e.dataset.eventKinds.split(' ').includes(kind);e.classList.toggle('calendar-muted-v30',!active);const a=e.querySelector('a');if(a){if(active){a.href='#day-'+e.dataset.calendarDay;a.removeAttribute('aria-disabled');}else{a.removeAttribute('href');a.setAttribute('aria-disabled','true');}}});
  root.querySelector('[data-calendar-empty]').hidden=[...root.querySelectorAll('[data-event-group]')].some(e=>!e.hidden);
  root.querySelectorAll('[data-calendar-neighbour]').forEach(a=>{const u=new URL(a.href);if(kind==='all')u.searchParams.delete('view');else u.searchParams.set('view',kind);a.href=u.pathname+u.search;});
  if(update){const u=new URL(location.href);if(kind==='all')u.searchParams.delete('view');else u.searchParams.set('view',kind);u.hash='';history.replaceState(null,'',u.pathname+u.search);}
 }
 filter(new URLSearchParams(location.search).get('view')||'all',false);
 root.querySelectorAll('[data-calendar-filter]').forEach(b=>b.addEventListener('click',()=>filter(b.dataset.calendarFilter,true)));
})();
