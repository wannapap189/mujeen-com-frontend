import fs from 'node:fs';
import path from 'node:path';
export function addCultureQuest(){
 const source=JSON.parse(fs.readFileSync('quest-content-v19.json','utf8'));
 const legacy=JSON.parse(fs.readFileSync('dist/game-learning-v8.json','utf8'));
 const sets=['','en/','zh/'].map((prefix,i)=>{const catalog=JSON.parse(fs.readFileSync('dist/'+prefix+'data.json','utf8')).articles;return [...legacy[i],...source.map(q=>{const a=catalog.find(a=>a.id===q.article);if(!a)throw Error('Missing quest article '+q.article);return {id:q.id,image:a.image,alt:a.imageAlt,topic:a.title,question:q.question[i],choices:q.choices.map(c=>c[i]),correct:q.correct,explanation:q.explanation[i],url:'/articles/'+a.id+'/'};})]});
 if(sets.some(s=>s.length!==30||new Set(s.map(q=>q.id)).size!==30))throw Error('Quest requires 30 unique questions');
 fs.writeFileSync('dist/quest-catalog-v19.json',JSON.stringify(sets));
 for(const f of fs.readdirSync('dist',{recursive:true}).filter(f=>f.endsWith('.html'))){let h=fs.readFileSync(path.join('dist',f),'utf8');if(!h.includes('id="knowledge-game"')&&!h.includes('data-learning-points'))continue;const i=f.startsWith('en'+path.sep)?1:f.startsWith('zh'+path.sep)?2:0,L=a=>a[i];
  h=h.replace('<html ','<html data-quest-v19 ');
  if(h.includes('id="knowledge-game"')){
   h=h.replace('id="knowledge-game"','id="knowledge-game" data-quest-v19');
   h=h.replace(/(<script type="application\/json" id="knowledge-game-data">)[\s\S]*?(<\/script>)/,(_,a,b)=>a+JSON.stringify(sets[i]).replaceAll('<','\\u003c')+b);
   const toolbar=`<div class="quest-toolbar"><div role="group" aria-label="${L(['รูปแบบคำถาม','Question mode','題目模式'])}"><button type="button" class="button" id="quest-daily" aria-pressed="true">${L(['ชุดประจำวัน · 3 ข้อ','Today’s 3 questions','今日 3 題'])}</button><button type="button" class="button outline" id="quest-practice" aria-pressed="false">${L(['ฝึกเล่นทั้งคลัง','Practise the full set','練習全部題目'])}</button></div><time id="quest-date"></time></div>`;
   h=h.replace('<div id="knowledge-game"',toolbar+'<div id="knowledge-game"');
   const note=L(['มี 30 คำถาม เลือกวันละ 3 ข้อตามเวลาไทย วนครบชุดใน 10 วัน ฝึกซ้ำได้ไม่จำกัด การฝึกไม่เพิ่มคะแนน ส่วนชุดประจำวันให้ 10 คะแนนเมื่อตอบข้อนั้นถูกครั้งแรก รวมสูงสุด 300 คะแนน คะแนนไม่หมดอายุอัตโนมัติ แต่จะหายได้หากล้างข้อมูลเบราว์เซอร์ และยังไม่ใช่แต้มสมาชิกสำหรับแลกรางวัล','Thirty questions rotate in sets of three each day, on Thailand time, completing a cycle in ten days. Practise as often as you like without adding points. A first correct daily answer earns ten points per question, up to 300 in total. Scores have no automatic expiry but can be lost if browser data is cleared; they are not redeemable membership points.','30 道題目依泰國時間每天輪換 3 題，10 天完成一輪。可不限次練習，練習不加分；每日題目首次答對每題得 10 分，累計最高 300 分。分數不會自動到期，但清除瀏覽器資料可能遺失，亦不是可兌換獎勵的會員點數。']);
   h=h.replace(/(<p class="game-note" id="game-storage-note">)[\s\S]*?(<\/p>)/,(_,a,b)=>a+note+b);
   h=h.replace('</section><script type="application/json"', '</section><script type="application/json"');
  }
  h=h.replace(/(<strong data-learning-points>)[\s\S]*?(<\/strong>)/g,(_,a,b)=>a+'0 / 300'+b);
  h=h.replace('</head>','<script defer src="/quest-engine-v19.js"></script><script defer src="/quest-v19.js"></script></head>');fs.writeFileSync(path.join('dist',f),h);
 }
 for(const prefix of ['','en/','zh/']){const f='dist/'+prefix+'app.js';let s=fs.readFileSync(f,'utf8');s=s.replace('if(game){','if(game&&!game.hasAttribute("data-quest-v19")){');fs.writeFileSync(f,s)}
 const f='dist/completion-v8.js';let s=fs.readFileSync(f,'utf8');s=s.replace("if($('[data-learning-points]')){","if($('[data-learning-points]')&&!document.documentElement.hasAttribute('data-quest-v19')){");fs.writeFileSync(f,s);
 console.log('Culture Quest: 30 questions, daily rotation, repeat practice and first-answer scoring.');
}
