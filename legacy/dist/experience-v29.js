(()=>{'use strict';
const form=document.getElementById('concierge-form');
if(form){const lang=form.dataset.locale,index=['th','en','zh'].indexOf(lang),L=a=>a[Math.max(index,0)],params=new URLSearchParams(location.search),topic=form.elements.topic,piece=form.elements.piece;
 for(const [name,input]of [['topic',topic],['piece',piece]])if([...input.options].some(o=>o.value===params.get(name)))input.value=params.get(name);
 form.elements.language.value=lang;
 const destination=params.get('destination');if(destination)form.elements.note.value=L(['สนใจเส้นทาง: ','Interested in visiting: ','感興趣的旅程：'])+destination.slice(0,150);
 form.addEventListener('submit',e=>{e.preventDefault();const selected=n=>form.elements[n].selectedOptions[0]?.textContent||'',value=n=>form.elements[n].value.trim();
  const rows=['MUJEEN · '+selected('topic')];
  if(value('name'))rows.push(L(['ชื่อ: ','Name: ','稱呼：'])+value('name'));
  if(value('piece'))rows.push(L(['องค์ที่สนใจ: ','Artwork: ','作品：'])+selected('piece'));
  rows.push(L(['ภาษาที่สะดวก: ','Preferred language: ','偏好語言：'])+selected('language'));
  if(value('preferred'))rows.push(L(['ช่วงเวลาที่สะดวก: ','Preferred time: ','方便時間：'])+value('preferred'));
  if(value('note'))rows.push(value('note'));
  const message=rows.join('\n');document.getElementById('concierge-message').value=message;document.getElementById('concierge-line').href='https://line.me/R/oaMessage/%40mujeen/?'+encodeURIComponent(message);document.getElementById('concierge-result').hidden=false;document.getElementById('concierge-result').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'nearest'});
 });
 document.getElementById('concierge-copy').addEventListener('click',async()=>{const input=document.getElementById('concierge-message'),status=document.getElementById('concierge-status');try{await navigator.clipboard.writeText(input.value);status.textContent=L(['คัดลอกแล้ว วางข้อความในแชต LINE ได้เลย','Copied. Paste this into your LINE chat.','已複製，可貼到 LINE 對話中。']);}catch{input.focus();input.select();status.textContent=L(['เลือกข้อความไว้แล้ว กรุณาคัดลอกจากช่องนี้','The text is selected. Please copy it from this field.','已選取文字，請從此欄位複製。']);}});
}
const search=document.getElementById('guide-search');
// Descriptive Chinese terms also find the original-name temple articles.
const searchAliases=[['仙殿',['muntra-siam','muntrasiam']],['วิหารเซียน',['muntra-siam','muntrasiam']],['四耳五眼',['sihuhata']],['茅山',['maoshan']],['門神',['door-gods','menshen']]];
if(search){const lang=search.closest('[data-locale]').dataset.locale,i=Math.max(0,['th','en','zh'].indexOf(lang)),L=a=>a[i],prefix=i?'/'+lang:'',input=document.getElementById('guide-query'),status=document.getElementById('guide-status'),results=document.getElementById('guide-results');let catalog,revision=0;
 async function find(){const rev=++revision,q=input.value.trim().toLocaleLowerCase();results.replaceChildren();if(!q)return;status.textContent=L(['กำลังค้นหา…','Searching…','搜尋中…']);try{catalog??=await fetch(prefix+'/data.json').then(r=>{if(!r.ok)throw Error('unavailable');return r.json();});if(rev!==revision)return;const terms=[...new Set([...q.split(/\s+/).filter(Boolean),...searchAliases.filter(([key])=>q.includes(key)).flatMap(([,values])=>values)])];const hits=catalog.articles.map(a=>({a,score:terms.reduce((n,t)=>n+(a.id.toLocaleLowerCase().includes(t)?3:0)+(a.title.toLocaleLowerCase().includes(t)?5:0)+(a.desc?.toLocaleLowerCase().includes(t)?2:0)+(a.answer?.toLocaleLowerCase().includes(t)?1:0),0)})).filter(x=>x.score).sort((a,b)=>b.score-a.score).slice(0,9);status.textContent=hits.length?L(['เรื่องที่เกี่ยวข้องกับคำค้นของคุณ','Stories related to your search','與搜尋相關的文章']):L(['ยังไม่พบเรื่องที่ตรง ลองใช้คำสั้นลง หรือคุยกับทีมด้านล่าง','No match yet. Try a shorter keyword or talk to the team below.','暫未找到相關文章，請嘗試較短的關鍵字，或聯絡下方團隊。']);for(const {a}of hits){const card=document.createElement('article'),title=document.createElement('h2'),link=document.createElement('a'),copy=document.createElement('p');link.href=prefix+'/articles/'+encodeURIComponent(a.id)+'/';link.textContent=a.title;title.append(link);copy.textContent=a.answer||a.desc;card.append(title,copy);results.append(card);}}catch{if(rev===revision)status.textContent=L(['คลังคำตอบยังโหลดไม่สำเร็จ กรุณาลองอีกครั้ง','The journal could not load. Please try again.','知識庫暫時無法載入，請再試一次。']);}}
 search.addEventListener('submit',e=>{e.preventDefault();find();});document.querySelectorAll('[data-guide-query]').forEach(b=>b.addEventListener('click',()=>{input.value=b.dataset.guideQuery;find();}));
}
})();
