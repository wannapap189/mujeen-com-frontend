import fs from 'node:fs';import path from 'node:path';
import {articleRowsV8,newArticleSource} from './article-content-v8.mjs';
import {articles} from './build.mjs';import {rows} from './translations.mjs';import {editorialRows} from './editorial-v4.mjs';import {expansionRows} from './expansion.mjs';import {gameRows} from './knowledge-game.mjs';import {variantRows} from './variants-b2.mjs';import {worldBRows} from './world-b7.mjs';
const root='dist';
function walk(p){return fs.readdirSync(p,{withFileTypes:true}).flatMap(e=>e.isDirectory()&&!['en','zh','assets'].includes(e.name)?walk(path.join(p,e.name)):e.isFile()&&e.name.endsWith('.html')?[path.join(p,e.name)]:[])}
const originals=walk(root).map(f=>({relative:path.relative(root,f).replaceAll('\\','/'),html:fs.readFileSync(f,'utf8')}));
function switcher(file,lang){const route='/'+file.replace(/index.html$/,'');return `<details class="language-picker"><summary aria-label="Language">${lang==='th'?'TH':lang==='en'?'EN':'中文'}</summary><div>${[['th','ไทย'],['en','English'],['zh','简体中文']].map(([l,label])=>`<a href="${l==='th'?'':'/'+l}${route}" lang="${l==='zh'?'zh-Hans':l}" ${l===lang?'aria-current="page"':''}>${label}</a>`).join('')}</div></details>`}
function write(file,s){fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,s)}
for(const lang of ['en','zh']){
 const index=lang==='en'?1:2;
 const sourceRows=[...articleRowsV8,...rows,...editorialRows,...expansionRows,...gameRows,...variantRows,...worldBRows];
 const rawPairs=sourceRows.flatMap(r=>{const paragraphs=r.map(text=>text.split(/\n\s*\n/).map(p=>p.trim()));return [[r[0],r[index]],...(paragraphs[0].length>1&&paragraphs.every(p=>p.length===paragraphs[0].length)?paragraphs[0].map((text,n)=>[text,paragraphs[index][n]]):[])]});
 const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const pairs=rawPairs.flatMap(([th,tr])=>th===escape(th)?[[th,tr]]:[[escape(th),escape(tr)],[th,tr]]),exact=new Map(rawPairs);
 pairs.sort((a,b)=>b[0].length-a[0].length);
 const translate=s=>{const urls=[];s=s.replace(/https:\/\/[^\s"'<>]+/g,m=>{urls.push(m);return `__PROTECTED_URL_${urls.length-1}__`});for(const [th,tr]of pairs){if(tr===undefined)throw Error('Missing '+th);s=s.split(th).join(tr)}return s.replace(/__PROTECTED_URL_(\d+)__/g,(_,i)=>urls[+i])};
 for(const file of originals){let h=translate(file.html).replace('<html lang="th">',`<html lang="${lang==='en'?'en':'zh-Hans'}">`).replaceAll('href="/','href="/'+lang+'/').replaceAll('href="/'+lang+'/assets/','href="/assets/').replaceAll('href="/'+lang+'/style.css','href="/style.css').replaceAll('href="/'+lang+'/brand-v5.css','href="/brand-v5.css').replace('src="/app.js"',`src="/${lang}/app.js"`);h=h.replaceAll('href="/'+lang+'/brand-b7.css','href="/brand-b7.css').replaceAll('href="/'+lang+'/brand-b2.css','href="/brand-b2.css').replaceAll('href="/'+lang+'/compare-b2.css','href="/compare-b2.css');h=h.replaceAll('href="/'+lang+'/brand-v6.css','href="/brand-v6.css').replaceAll('href="/'+lang+'/design-variants.css','href="/design-variants.css');h=h.replace('<!--language-switch-->',switcher(file.relative,lang));h=h.replace('family=Noto+Sans+Thai', 'family=Noto+Serif+TC:wght@400;500;600&family=Noto+Sans+TC:wght@400;500;600&family=Noto+Sans+Thai');write(root+'/'+lang+'/'+file.relative,h)}
 const translateData=value=>typeof value==='string'?(exact.get(value)??translate(value)):Array.isArray(value)?value.map(translateData):value&&typeof value==='object'?Object.fromEntries(Object.entries(value).map(([k,v])=>[k,translateData(v)])):value;
 let app=translate(fs.readFileSync(root+'/app.js','utf8'));app=app.replaceAll('href="/','href="/'+lang+'/').replace("fetch('/data.json')",`fetch('/${lang}/data.json')`).replaceAll("toLocaleLowerCase('th')",`toLocaleLowerCase('${lang==='zh'?'zh-CN':lang}')`);write(root+'/'+lang+'/app.js',app);write(root+'/'+lang+'/data.json',JSON.stringify(translateData(JSON.parse(fs.readFileSync(root+'/data.json','utf8')))));
}
for(const f of originals)write(root+'/'+f.relative,f.html.replace('<!--language-switch-->',switcher(f.relative,'th')));
console.log(`Localized ${originals.length} routes in Thai, English and Traditional Chinese (${originals.length*3} pages)`);
// Complete the selected pink experience after the shared editorial templates.
const {completeExperience}=await import('./completion-v8.mjs');
completeExperience();
const {completeCommunity}=await import('./completion-v10.mjs');
completeCommunity();
const {finishCommunity}=await import('./completion-v15.mjs');
finishCommunity();
const {addContributors}=await import('./contribute-v16.mjs');
addContributors();
const {enhanceExperience}=await import('./enhance-v18.mjs');
enhanceExperience();
const {addCultureQuest}=await import('./quest-v19.mjs');
addCultureQuest();
const {addJourneys}=await import('./journeys-v21.mjs');
addJourneys();
const {addLibraryReaders}=await import('./library-v26.mjs');
addLibraryReaders();
const {addPeopleStories}=await import('./people-v26.mjs');
addPeopleStories();
const {addTarotSharePages}=await import('./tarot-share-v26.mjs');
addTarotSharePages();
const {finalizeLanguages}=await import('./traditional-v15.mjs');
finalizeLanguages();
const {applySeo}=await import('./seo-v8.mjs');
applySeo();
