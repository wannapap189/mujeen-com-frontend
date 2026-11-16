import fs from 'node:fs';
import path from 'node:path';
const files=fs.readdirSync('dist',{recursive:true}).filter(p=>p.endsWith('.html'));
const issues=[],thai=new Set();
for(const file of files){
 const html=fs.readFileSync(path.join('dist',file),'utf8');
 if((html.match(/<h1[ >]/g)||[]).length!==1)issues.push(file+': expected one h1');
 if(!html.includes('noindex'))issues.push(file+': missing prototype noindex');
 for(const [,url]of html.matchAll(/(?:href|src)="(\/[^"?#]*)(?:[?#][^"]*)?"/g)){
  let target=path.join('dist',decodeURI(url));if(url.endsWith('/'))target=path.join(target,'index.html');
  if(!fs.existsSync(target))issues.push(file+': missing '+url);
 }
 if(/^(en|zh)[\\/]/.test(file)){
  const s=html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g,'').replace(/https:\/\/[^\s"'<>]+/g,'').replaceAll('ไทย','');
  for(const m of s.match(/[ก-๙][ก-๙\s.,:–—()ๆ·]+/g)||[])thai.add(m.trim());
 }
}
for(const locale of ['en','zh']){
 const js=fs.readFileSync('dist/'+locale+'/app.js','utf8').replace(/https:\/\/[^\s"'<>]+/g,'');
 for(const m of js.match(/[ก-๙][ก-๙\s.,:–—()ๆ·]+/g)||[])thai.add(m.trim());
}
console.log(JSON.stringify({pages:files.length,issues:[...new Set(issues)],untranslated:[...thai]},null,2));
if(issues.length||thai.size)process.exitCode=1;
