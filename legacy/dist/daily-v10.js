(async()=>{
 'use strict';
 const D=window.MujeenDaily,$=s=>document.querySelector(s),i=document.documentElement.lang==='en'?1:document.documentElement.lang==='zh-Hant'?2:0,L=a=>a[i],prefix=['','/en','/zh'][i];
 const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
 const save=(key,v)=>{try{localStorage.setItem(key,JSON.stringify(v));return true}catch{return false}};
 const make=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
 if($('#daily-catalog')){
  const articles=await window.MujeenLoadData($('#daily-catalog')),valid=new Set(articles.map(a=>a.id));let day=D.dayKey(),offset=0;
  let recent=read('mujeen-daily-seen-v18',[]);recent=Array.isArray(recent)?recent.filter(id=>valid.has(id)).slice(-articles.length):[];
  const stored=read('mujeen-daily-selection-v18',null);let chosen=stored&&stored.day===day&&Array.isArray(stored.ids)?stored.ids.map(id=>articles.find(a=>a.id===id)).filter(Boolean):[];
  function select(){chosen=D.dailyArticles(articles,day,offset,recent);recent=[...recent.filter(id=>!chosen.some(a=>a.id===id)),...chosen.map(a=>a.id)].slice(-articles.length);save('mujeen-daily-seen-v18',recent);save('mujeen-daily-selection-v18',{day,ids:chosen.map(a=>a.id)})}
  const show=()=>{if(chosen.length!==Math.min(3,articles.length))select();const now=new Date(day+'T05:00:00Z');$('#today-date').textContent=new Intl.DateTimeFormat(['th-TH','en-GB','zh-TW'][i],{timeZone:'Asia/Bangkok',dateStyle:'full'}).format(now);const grid=$('#today-articles');grid.replaceChildren();for(const a of chosen){const link=make('a',undefined,'v10-today-article');link.href=prefix+'/articles/'+a.id+'/';const image=make('img');image.src='/assets/'+a.image;image.alt=a.imageAlt;image.loading='lazy';const body=make('div');body.append(make('span',a.category,'eyebrow'),make('h3',a.title),make('span',L(['อ่านเรื่องนี้','Read this story','閱讀文章'])+' ↗','text-link'));link.append(image,body);grid.append(link)}};
  $('#today-shuffle').addEventListener('click',()=>{offset++;select();show();$('#today-status').textContent=L(['เลือกเรื่องให้อีกชุดแล้ว','A fresh selection is ready.','已為你換一組內容。'])});
  const refresh=()=>{const key=D.dayKey();if(key!==day){day=key;offset=0;select();show()}};document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});setInterval(refresh,60000);show();
 }
 if(!$('#greeting-data'))return;
 const data=JSON.parse($('#greeting-data').textContent),form=$('#greeting-controls'),status=$('#greeting-status');
 const C=D.createCardDeck(data.deities.length,data.sharedWishes.length+1,data.themes.length);
 const indexFor=(deity,blessing,theme)=>deity+data.deities.length*(blessing+(data.sharedWishes.length+1)*theme);
 const migrateIndex=index=>{const old=D.card(index);return indexFor(old.deity,old.blessing,old.theme)};
 let seed=read('mujeen-greeting-seed-v3',null);
 if(!Number.isInteger(seed)||seed<0||seed>=C.combinations){
  const oldSeed=read('mujeen-greeting-seed-v2',null);
  if(Number.isInteger(oldSeed)&&oldSeed>=0&&oldSeed<D.combinations)seed=migrateIndex(oldSeed);
  else{const random=new Uint32Array(1);crypto.getRandomValues(random);seed=random[0]%C.combinations}
  save('mujeen-greeting-seed-v3',seed);
 }
 const legacyHistory=D.restoreHistory(read('mujeen-greeting-exports-v2',[])).map(item=>({...item,index:migrateIndex(item.index)}));
 let history=C.restoreHistory(read('mujeen-greeting-exports-v3',legacyHistory)),selection=C.dailyCard(D.dayKey(),seed),file=null,objectUrl=null,revision=0;
 const requestedDeity=data.deities.findIndex(deity=>deity.id===new URLSearchParams(location.search).get('deity'));
 if(requestedDeity>=0)selection=C.card(indexFor(requestedDeity,0,selection.theme));
 const imageCache=new Map(),seenChoices=[];
 function load(src){if(imageCache.has(src))return imageCache.get(src);const result=new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error('image'));im.src=src}).catch(error=>{imageCache.delete(src);throw error});imageCache.set(src,result);return result}
 const locale=()=>Number(form.elements.language.value),dayValue=()=>form.elements.day.value==='today'?new Date(D.dayKey()+'T00:00:00Z').getUTCDay():Number(form.elements.day.value);
 function applySelection(){form.elements.deity.value=selection.deity;form.elements.blessing.value=selection.blessing;form.elements.theme.value=selection.theme}
 async function render(){
  const version=++revision;file=null;$('#greeting-download').disabled=true;$('#greeting-share').disabled=true;
  selection=C.card(indexFor(Number(form.elements.deity.value),Number(form.elements.blessing.value),Number(form.elements.theme.value)));form.elements.day.disabled=selection.blessing>=4;
  const lang=locale(),p=data.deities[selection.deity],theme=data.themes[selection.theme],wish=selection.blessing===0?p.wish[lang]:data.sharedWishes[selection.blessing-1][lang];
  const greeting=selection.blessing===4?['ร่วมอนุโมทนาบุญ','Rejoicing in kindness','隨喜善行'][lang]:selection.blessing===5?['ส่งต่อความตั้งใจดี','A little kindness, shared','傳遞一份善意'][lang]:[`สวัสดี${data.days[dayValue()][0]}`,`Happy ${data.days[dayValue()][1]}`,`${data.days[dayValue()][2]}，願你安好`][lang];
  status.textContent=L(['กำลังจัดการ์ดให้คุณ…','Preparing your card…','正在準備祝福卡…']);
  try{
   if(document.fonts?.ready)await document.fonts.ready;
   if(document.fonts?.load)await Promise.allSettled([document.fonts.load('700 62px "Charmonman"',wish),document.fonts.load('400 78px "Chonburi"',greeting),document.fonts.load('600 56px "Noto Serif TC"',wish+'福'),document.fonts.load('500 43px "Noto Sans Thai"',wish)]);
   const [image,logo]=await Promise.all([load('/assets/'+p.image),load('/assets/mujeen-logo-wine.png')]);if(version!==revision)return;
   const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1350;const ctx=canvas.getContext('2d');if(!ctx)throw Error('canvas');
   window.MujeenGreeting.render(ctx,{theme,deity:{...p,name:p.name[lang]},image,logo,greeting,wish,locale:['th','en','zh'][lang],brandLabel:'mujeen.com'});
   const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('export')),'image/png'));if(version!==revision)return;
   file=new File([blob],`MUJEEN-${p.id}-${D.dayKey()}-${['th','en','zh'][lang]}.png`,{type:'image/png'});
   if(objectUrl)URL.revokeObjectURL(objectUrl);objectUrl=URL.createObjectURL(blob);$('#greeting-preview').src=objectUrl;$('#greeting-preview').alt=greeting+' · '+p.name[lang]+' · '+wish;
   $('#greeting-caption').textContent=wish;
   if($('#greeting-deity-name'))$('#greeting-deity-name').textContent=p.name[i];
   if($('#greeting-deity-description'))$('#greeting-deity-description').textContent=p.description[i];
   if($('#greeting-deity-link')){
    const articleUrl=new URL(p.route||prefix+'/articles/'+p.article+'/',location.origin);
    const look=new URLSearchParams(location.search).get('look');if(look)articleUrl.searchParams.set('look',look);
    $('#greeting-deity-link').href=articleUrl.pathname+articleUrl.search;
    $('#greeting-deity-link').textContent=p.route&&i!==0?L(['อ่านเรื่องราวขององค์นี้','Read the story (Thai)','閱讀故事（泰文）']):L(['อ่านเรื่องราวขององค์นี้','Read this deity’s story','閱讀這位神祇的故事']);
   }
   document.querySelectorAll('[data-greeting-deity]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.greetingDeity===p.id)));
   $('#greeting-download').disabled=false;$('#greeting-share').disabled=false;
   const used=history.some(h=>h.index===selection.index);status.textContent=used?L(['คุณเคยบันทึกการ์ดชุดนี้แล้ว เลือกแบบใหม่ได้ทุกเมื่อ','You have saved this design before. You can choose another.','你曾保存過這一款，可隨時換一張。']):L(['การ์ดพร้อมแล้ว','Your card is ready','祝福卡已就緒']);
  }catch{if(version===revision)status.textContent=L(['สร้างภาพไม่สำเร็จ ลองกดจัดการ์ดใหม่อีกครั้ง','The image could not be prepared. Please try again.','暫時無法生成圖片，請重試。'])}
 }
 function remember(){history=C.markExport(history,selection.index,D.dayKey());return save('mujeen-greeting-exports-v3',history)}
 form.addEventListener('change',render);form.addEventListener('submit',e=>{e.preventDefault();render()});
 function chooseForMe(){const random=new Uint32Array(1);crypto.getRandomValues(random);seenChoices.push(selection.index);selection=C.chooseCard(selection.index,[...history.map(h=>h.index),...seenChoices],random[0]/4294967296);if(seenChoices.length>C.combinations)seenChoices.splice(0,seenChoices.length-C.combinations);applySelection();render()}
 document.querySelectorAll('[data-greeting-deity]').forEach(button=>button.addEventListener('click',()=>{
  const deity=data.deities.findIndex(item=>item.id===button.dataset.greetingDeity);if(deity<0)return;
  selection=C.card(indexFor(deity,0,Number(form.elements.theme.value)));applySelection();render();
 }));
 $('#greeting-choose')?.addEventListener('click',chooseForMe);
 $('#greeting-new').addEventListener('click',chooseForMe);
 $('#greeting-download').addEventListener('click',()=>{if(!file)return;const a=make('a');a.href=objectUrl;a.download=file.name;a.click();const stored=remember();status.textContent=L(['ดาวน์โหลดภาพแล้ว เลือกภาพนี้จากอัลบั้มเพื่อส่งใน LINE','Image downloaded. Select it from your photos to send in LINE.','圖片已下載，可在 LINE 中從相冊選擇發送。'])+(stored?'':L([' ประวัติจะอยู่เฉพาะครั้งนี้',' History is available only in this session.',' 記錄僅在本次訪問中保留。']))});
 $('#greeting-share').addEventListener('click',async()=>{if(!file)return;if(!navigator.share||!navigator.canShare?.({files:[file]})){status.textContent=L(['อุปกรณ์นี้แชร์ไฟล์ตรงไม่ได้ กรุณาบันทึกภาพแล้วส่งใน LINE','Direct file sharing is unavailable. Download the image and send it in LINE.','此設備不支持直接分享文件，請先下載圖片再通過 LINE 發送。']);return}try{await navigator.share({files:[file],title:'MUJEEN'});remember();status.textContent=L(['ส่งต่อผ่านเมนูแชร์ของอุปกรณ์แล้ว','Shared through your device’s share menu.','已通過設備分享菜單分享。'])}catch(e){status.textContent=e.name==='AbortError'?L(['ยกเลิกการแชร์แล้ว การ์ดยังอยู่ที่นี่','Sharing cancelled. Your card is still here.','已取消分享，祝福卡仍保留在此。']):L(['แชร์ไม่สำเร็จ คุณยังบันทึกภาพแล้วส่งเองได้','Sharing failed. You can still download and send the image.','分享未成功，仍可下載圖片後自行發送。'])}});
 $('#greeting-reset').addEventListener('click',()=>{selection=C.dailyCard(D.dayKey(),seed);form.elements.day.value='today';applySelection();render()});
 let greetingDay=D.dayKey();
 function newDay(){const key=D.dayKey();if(key===greetingDay)return;greetingDay=key;if(form.elements.day.value==='today'){selection=C.dailyCard(key,seed);applySelection();render()}}
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)newDay()});setInterval(newDay,60000);
 applySelection();render();window.addEventListener('pagehide',event=>{if(!event.persisted&&objectUrl)URL.revokeObjectURL(objectUrl)});
})().catch(()=>{});
