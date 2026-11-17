import fs from 'node:fs';
import path from 'node:path';
export function correctDeityNames(text){
 return text
  .replace(/กุมารฟาไฉ(?:เทพเซียนพนัน)?ไท่จื้อ/g,'กุมารฟาไฉเทพเซียนพนัน')
  .replace(/(สี่หูห้าตา(?:เทพเซียนพนัน)?|กุมารฟาไฉ(?:เทพเซียนพนัน)?|เทพเซียนพนัน)\s+MUJEEN\b/g,'$1')
  .replace(/ฟาไฉ MUJEEN/g,'กุมารฟาไฉเทพเซียนพนัน')
  .replace(/สี่หูห้าตา(?!เทพเซียนพนัน)/g,'สี่หูห้าตาเทพเซียนพนัน')
  .replace(/กุมารฟาไฉ(?!เทพเซียนพนัน)/g,'กุมารฟาไฉเทพเซียนพนัน');
}
function normalizeData(value,key=''){
 if(['sources','cues','sourceTitle','sourceDescription','transcript','sourceRange','originalTitle'].includes(key))return value;
 if(typeof value==='string')return correctDeityNames(value);
 if(Array.isArray(value))return value.map(v=>normalizeData(v));
 if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,normalizeData(v,k)]));
 return value;
}
export function applyDeityNames(){
 let changed=0;
 for(const relative of fs.readdirSync('dist',{recursive:true}).filter(f=>/\.(html|js|json)$/.test(f)&&!f.replaceAll('\\','/').startsWith('assets/'))){
  const file=path.join('dist',relative),old=fs.readFileSync(file,'utf8');let next;
  if(relative.endsWith('.json'))next=JSON.stringify(normalizeData(JSON.parse(old)));
  else if(relative.endsWith('.html')){
   const preserved=[];
   let html=old.replace(/<section class="article-sources"[\s\S]*?<\/section>|<details class="teacher-transcript-v29"[\s\S]*?<\/details>/g,block=>{preserved.push(block);return `__ORIGINAL_WORDING_V39_${preserved.length-1}__`;});
   next=correctDeityNames(html).replace(/__ORIGINAL_WORDING_V39_(\d+)__/g,(_,n)=>preserved[+n]);
  }else next=correctDeityNames(old);
  if(next!==old){fs.writeFileSync(file,next);changed++;}
 }
 console.log(`Deity names: corrected ${changed} local files; original-source titles and transcripts preserved.`);
}
