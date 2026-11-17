import fs from 'node:fs';
import path from 'node:path';

// Stories explicitly removed by the owner from the local review on 17 November 2026.
export const removedStories=[
 {article:'student-first-feng-shui-lesson',clip:'student-first-lesson',source:'EkBDjptZPTQ'},
 {article:'students-songkhla-wai-khru',clip:'student-songkhla-community',source:'OZqXyaYPPLM'}
];
export function removeRejectedStories(directory='dist'){
 const root=path.resolve(directory),containsRemoved=s=>removedStories.some(x=>[x.article,x.clip,x.source].some(id=>s.includes(id)));
 const resolve=relative=>{const target=path.resolve(root,relative);if(!target.startsWith(root+path.sep))throw Error('Removal outside public directory');return target;};
 let removed=0,changed=0;
 for(const item of removedStories){
  const files=['','en/','zh/'].map(prefix=>`${prefix}articles/${item.article}/index.html`);
  for(const suffix of ['.mp4','.webp','.th.vtt','.en.vtt','.zh-Hant.vtt'])files.push(`assets/community-v39/${item.clip}${suffix}`);
  for(const file of files){const target=resolve(file);if(fs.existsSync(target)){fs.unlinkSync(target);removed++;}}
 }
 for(const prefix of ['','en/','zh/']){
  const file=resolve(prefix+'data.json');if(!fs.existsSync(file))continue;
  const data=JSON.parse(fs.readFileSync(file,'utf8'));data.articles=data.articles.filter(a=>!removedStories.some(s=>s.article===a.id));fs.writeFileSync(file,JSON.stringify(data));
 }
 const manifest=resolve('teacher-clips-v29.json');if(fs.existsSync(manifest)){const clips=JSON.parse(fs.readFileSync(manifest,'utf8')).filter(c=>!removedStories.some(s=>s.clip===c.id));fs.writeFileSync(manifest,JSON.stringify(clips));}
 const files=fs.readdirSync(root,{recursive:true}).filter(f=>f.endsWith('.html')&&!f.replaceAll('\\','/').startsWith('assets/'));
 for(const relative of files){const file=resolve(relative),before=fs.readFileSync(file,'utf8');if(!containsRemoved(before))continue;const after=before.replace(/<article\b[^>]*>[\s\S]*?<\/article>/g,card=>containsRemoved(card)?'':card);if(before!==after){fs.writeFileSync(file,after);changed++;}}
 console.log(`Removed rejected stories from ${root}: ${removed} public files, ${changed} page listings.`);
}
