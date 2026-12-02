(()=>{'use strict';
 const lang=document.documentElement.lang,i=lang.startsWith('en')?1:lang.startsWith('zh')?2:0,L=a=>a[i];
 window.MujeenLoadData=async(raw)=>{
  if(!raw.dataset.src)return JSON.parse(raw.textContent);
  const section=document.querySelector(raw.id==='daily-catalog'?'#today-articles':'#discover');
  const button=document.querySelector(raw.id==='daily-catalog'?'#today-shuffle':'#recommend');
  if(button){button.disabled=true;button.setAttribute('aria-busy','true')}
  if(section&&'IntersectionObserver' in window)await new Promise(resolve=>{const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){observer.disconnect();resolve()}},{rootMargin:'350px'});observer.observe(section)});
  try{const r=await fetch(raw.dataset.src,{signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error('data');const data=await r.json();if(button){button.disabled=false;button.removeAttribute('aria-busy')}return data}
  catch(error){if(section){const p=document.createElement('p');p.setAttribute('role','status');p.textContent=L(['โหลดเรื่องแนะนำไม่สำเร็จ ','Could not load suggested stories. ','未能載入推薦故事。']);const a=document.createElement('a');a.href=['','/en','/zh'][i]+'/articles/';a.textContent=L(['เปิดคลังบทความ','Browse all articles','瀏覽全部文章']);p.append(a);section.prepend(p)}throw error}
 };
 const panels=[...document.querySelectorAll('[data-book-platform]')];if(!panels.length)return;
 const settings=fetch('/api/v1/books').then(r=>{if(!r.ok)throw Error('api');return r.json()}).then(d=>({url:d.libraryUrl})).catch(()=>fetch('/book-platform.json').then(r=>r.json()));
 settings.then(config=>{
  if(!config.url)return;const url=new URL(config.url);
  if(url.protocol!=='https:'&&!(url.protocol==='http:'&&['127.0.0.1','localhost'].includes(url.hostname)))return;
  for(const panel of panels){const link=panel.querySelector('[data-platform-link]');link.href=url.href;link.textContent=L(['ไปที่แพลตฟอร์มหนังสือ ↗','Open the book platform ↗','前往書籍平台 ↗']);panel.querySelector('[data-platform-note]').textContent=L(['เปิดแพลตฟอร์มหนังสือในแท็บใหม่ ใช้บัญชีและสิทธิ์ของระบบนั้น','Opens the book platform in a new tab. Use that platform’s account and access.','將於新分頁開啟書籍平台，請使用該平台的帳戶及閱讀權限。']);}
 }).catch(()=>{});
})();
