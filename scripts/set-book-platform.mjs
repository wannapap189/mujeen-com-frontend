import fs from 'node:fs';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..'),input=process.argv[2];
if(!input)throw Error('Provide the real book platform URL, or --clear.');
let url=null;
if(input!=='--clear'){
 const parsed=new URL(input);
 if(parsed.username||parsed.password||!(parsed.protocol==='https:'||parsed.protocol==='http:'&&['localhost','127.0.0.1'].includes(parsed.hostname)))throw Error('Use HTTPS, or localhost for local review; no credentials in URL.');
 url=parsed.href;
}
const data=JSON.stringify({url},null,2)+'\n';
const design=path.resolve(root,'../mujeen-com-design');
const targets=[path.join(root,'legacy/book-platform.json'),path.join(root,'legacy/dist/book-platform.json'),path.join(root,'apps/frontend/public/book-platform.json')];
if(fs.existsSync(path.join(design,'localize.mjs')))targets.push(path.join(design,'book-platform.json'),path.join(design,'dist/book-platform.json'));
for(const target of targets){fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,data);}
console.log(url?'Book platform URL saved. Restart the local app if it is running.':'Book platform URL cleared; the honest contact fallback remains.');
