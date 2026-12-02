import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {htmlToDOM} from 'html-react-parser';
import {spawnSync} from 'node:child_process';
const root=path.resolve(import.meta.dirname,'..'), source=path.join(root,'legacy/dist');
// Generated pages are rebuilt from the checked-in editorial modules and public assets.
if(process.env.MUJEEN_SKIP_EDITORIAL_BUILD!=='1'||!fs.existsSync(path.join(source,'tarot/index.html'))){
 const build=spawnSync(process.execPath,['localize.mjs'],{cwd:path.join(root,'legacy'),stdio:'inherit',env:process.env});
 if(build.status!==0)throw Error('Editorial build failed');
}
const target=path.join(root,'apps/frontend/public');
fs.mkdirSync(target,{recursive:true});
const walk=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):[path.join(dir,e.name)]);
for(const file of walk(source)){const rel=path.relative(source,file);if(file.endsWith('.html')||['robots.txt','sitemap.xml','_headers','_redirects'].includes(rel))continue;const out=path.join(target,rel);fs.mkdirSync(path.dirname(out),{recursive:true});fs.copyFileSync(file,out);}
const text=node=>node.type==='text'?node.data:(node.children||[]).map(text).join('');
const all=(nodes,test)=>nodes.flatMap(n=>[...(test(n)?[n]:[]),...all(n.children||[],test)]);
const byTag=(nodes,tag)=>all(nodes,n=>n.name===tag);
const catalog={},games={},pages={},styles=new Map();
const {tarotDeck:tarot}=await import(pathToFileURL(path.join(root,'legacy/oracle52-content.mjs')).href);
for(const lang of ['th','en','zh']){
 const prefix=lang==='th'?'':lang+'/';
 const data=JSON.parse(fs.readFileSync(path.join(source,prefix,'data.json'),'utf8'));
 const booksHtml=fs.readFileSync(path.join(source,prefix,'library/index.html'),'utf8');
 const cards=all(htmlToDOM(booksHtml),n=>n.name==='article'&&byTag([n],'a').some(a=>a.attribs?.class?.split(' ').includes('v8-book-cover')));
 const books=cards.map(card=>{
  const a=byTag([card],'a').find(n=>n.attribs?.href?.includes('/library/'));
  const img=byTag([card],'img')[0];
  return {id:a.attribs.href.split('/').filter(Boolean).at(-1),title:text(byTag([card],'h3')[0]||byTag([card],'h2')[0]||a).trim(),description:byTag([card],'p').map(text).join(' ').trim(),image:img?.attribs.src||null,price:0,currency:'THB',access:'free',downloadAvailable:false};
 });
 const services=['consultation','temple-visit','workshop'].map(id=>{
  const nodes=htmlToDOM(fs.readFileSync(path.join(source,prefix,'services',id,'index.html'),'utf8'));
  return {id,title:text(byTag(nodes,'h1')[0]).trim(),status:'request-only',price:null,currency:'THB'};
 });
 const reward=fs.readFileSync(path.join(source,prefix,'rewards/index.html'),'utf8');
 games[lang]=JSON.parse(reward.match(/<script type="application\/json" id="knowledge-game-data">([\s\S]*?)<\/script>/)[1]);
 catalog[lang]={articles:data.articles,books,services};
}
for(const file of walk(source).filter(f=>f.endsWith('.html'))){
 const key=path.relative(source,file).replaceAll('\\','/').replace(/index.html$/,'');
 const html=fs.readFileSync(file,'utf8'),nodes=htmlToDOM(html);
 const title=text(byTag(nodes,'title')[0]);
 const description=all(nodes,n=>n.name==='meta'&&n.attribs.name==='description')[0]?.attribs.content||title;
 const socialImage=all(nodes,n=>n.name==='meta'&&n.attribs.property==='og:image')[0]?.attribs.content;
 const imagePath=socialImage?new URL(socialImage).pathname:'/assets/sanctuary-paper-v6.png';
 let body=html.match(/<body[^>]*>([\s\S]*?)<\/body>/)[1].replace(/<script\b(?![^>]*type="application\/(?:ld\+)?json")[^>]*>[\s\S]*?<\/script>/gi,'');
 body+=(html.split('</head>')[0].match(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g)||[]).join('');
 body=body.replace(/(<script type="application\/json" id="tarot-data">)[\s\S]*?(<\/script>)/,(_,a,b)=>a+JSON.stringify(tarot.map(({reading,meaning,caution,...publicCard})=>publicCard)).replaceAll('<','\\u003c')+b);
 body=body.replaceAll('https://mujeen-com-design-20261115.enjoyableheath1.chatgpt.site',(process.env.SITE_URL||'https://www.mujeen.com').replace(/\/$/,''));
 const scripts=byTag(nodes,'script').filter(n=>n.attribs.src).map(n=>n.attribs.src);
 for(const n of byTag(nodes,'link').filter(n=>n.attribs.rel==='stylesheet'&&n.attribs.href.startsWith('/')))if(n.attribs.media!=='not all')styles.set(n.attribs.href,n.attribs);
 pages[key]={title,description,imagePath,body,scripts,quest:html.includes('<html data-quest-v19 ')};
}
const out=path.join(root,'packages/content');
fs.mkdirSync(out,{recursive:true});
const styleList=[...styles.values()];styleList.sort((a,b)=>Number(a.href==='/ux-v46.css')-Number(b.href==='/ux-v46.css'));
for(const [name,value]of Object.entries({catalog,'game-answers':games,'tarot-readings':tarot,pages,assets:{styles:styleList}}))fs.writeFileSync(path.join(out,name+'.json'),JSON.stringify(value,null,2)+'\n');
fs.writeFileSync(path.join(target,'membership-settings-v18.json'),JSON.stringify({mode:'account',sessionUrl:'/api/v1/auth/me',readingUrl:'/api/v1/tarot/reading',historyUrl:'/api/v1/tarot/history',registerUrl:'/my-mujeen/',loginUrl:'/my-mujeen/',line:'https://line.me/R/ti/p/%40mujeen'}));
const {addLlmsIndex}=await import('../legacy/llms-v44.mjs');
addLlmsIndex();
console.log('Prepared '+Object.keys(pages).length+' pages in Thai, English and Traditional Chinese with the selected pink design.');
