import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
const root=path.resolve(import.meta.dirname,'..');
const require=createRequire(path.join(root,'apps/frontend/package.json'));
const sharp=require(path.join(root,'node_modules/.pnpm',fs.readdirSync(path.join(root,'node_modules/.pnpm')).find(x=>x.startsWith('sharp@')),'node_modules/sharp'));
const stage=path.join(root,'../research/sihuhata-deck52-20261201/art-story-poses-v3');
const out=path.join(stage,'webp'),qa=path.join(stage,'qa');
fs.mkdirSync(out,{recursive:true});fs.mkdirSync(qa,{recursive:true});
const manifest=JSON.parse(fs.readFileSync(path.join(stage,'manifest.json'),'utf8'));
const records=[];
for(let n=1;n<=52;n++){
 const name='front-'+String(n).padStart(2,'0'),source=path.join(stage,name+'.png');
 if(!fs.existsSync(source))throw Error('Missing card '+n);
 const bytes=fs.readFileSync(source),meta=await sharp(bytes).metadata();
 if(meta.width<900||meta.height<1300||Math.abs(meta.width/meta.height-2/3)>.025)throw Error('Unexpected artwork dimensions '+n);
 records.push({number:n,title:manifest.cards[n-1].title,sha256:crypto.createHash('sha256').update(bytes).digest('hex'),width:meta.width,height:meta.height});
 await sharp(bytes).webp({quality:93,effort:5}).toFile(path.join(out,name+'.webp'));
}
if(new Set(records.map(x=>x.sha256)).size!==52)throw Error('Duplicate face files');
for(let p=0;p<7;p++){
 const layers=[];
 for(let n=p*8+1;n<=Math.min(p*8+8,52);n++){
  const idx=n-p*8-1;
  layers.push({input:await sharp(path.join(stage,'front-'+String(n).padStart(2,'0')+'.png')).resize(320,480).toBuffer(),left:(idx%4)*320,top:Math.floor(idx/4)*480});
 }
 await sharp({create:{width:1280,height:960,channels:3,background:'#fff7e9'}}).composite(layers).jpeg({quality:94}).toFile(path.join(qa,'sheet-'+(p+1)+'.jpg'));
}
fs.writeFileSync(path.join(stage,'asset-validation.json'),JSON.stringify({version:'story-poses-v3',cards:records},null,2));
if(process.argv.includes('--install')){
 const back=path.join(stage,'back.png');
 if(fs.existsSync(back))await sharp(back).webp({quality:93,effort:5}).toFile(path.join(out,'back.webp'));
 for(const folder of ['legacy/dist/assets/oracle52','apps/frontend/public/assets/oracle52']){
  fs.mkdirSync(path.join(root,folder),{recursive:true});
  for(const c of records){const name='front-'+String(c.number).padStart(2,'0')+'.webp';fs.copyFileSync(path.join(out,name),path.join(root,folder,name));}
  if(fs.existsSync(path.join(out,'back.webp')))fs.copyFileSync(path.join(out,'back.webp'),path.join(root,folder,'back.webp'));
 }
}
console.log(JSON.stringify({validated:records.length,installed:process.argv.includes('--install'),sheets:qa}));

