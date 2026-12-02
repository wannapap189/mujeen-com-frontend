import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {htmlToDOM} from 'html-react-parser';
const root=path.resolve(import.meta.dirname,'..'),dist=path.join(root,'legacy/dist');
const all=(nodes,test)=>nodes.flatMap(n=>[...(test(n)?[n]:[]),...all(n.children||[],test)]);
for(const prefix of ['','en/','zh/']){
 const home=fs.readFileSync(path.join(dist,prefix,'index.html'),'utf8');
 assert.ok(Buffer.byteLength(home)<100000,'homepage should not embed full catalogs');
 assert.match(home,/data-src="[^\"]*recommendation-data-v46.json"/);
 assert.ok(home.indexOf('src="/ux-v46.js"')<home.indexOf('src="/recommendations-v15.js'),'loader must run before its consumers');
 const daily=JSON.parse(fs.readFileSync(path.join(dist,prefix,'daily-catalog-v46.json'))),recs=JSON.parse(fs.readFileSync(path.join(dist,prefix,'recommendation-data-v46.json')));
 assert.ok(daily.length>200);assert.ok(daily.every(a=>a.id&&a.title&&a.category&&a.image));
 for(const id of new Set(recs.groups.flatMap(g=>g.topics.flatMap(t=>t.articles))))assert.ok(recs.articles.some(a=>a.id===id&&a.title&&a.answer),'missing recommendation '+id);
 for(const book of ['home','work','sihuhata','facai','immortal','workbook']){
  const html=fs.readFileSync(path.join(dist,prefix,'library',book,'index.html'),'utf8'),nodes=htmlToDOM(html);
  assert.equal(all(nodes,n=>n.attribs&&Object.hasOwn(n.attribs,'data-book-platform')).length,1);
  assert.equal(all(nodes,n=>n.name==='form'&&Object.hasOwn(n.attribs,'data-enquiry')).length,0,'old manual book request form removed');
 }
}
for(const name of ['ux-v46.js','recommendations-v15.js','daily-v10.js'])new vm.Script(fs.readFileSync(path.join(dist,name),'utf8'),{filename:name});
const origin='http://127.0.0.1:8138';
const routes=['/','/en/','/zh/','/library/','/library/home/','/my-mujeen/','/services/consultation/','/en/services/workshop/','/journeys/muntra-siam/','/ux-v46.css','/ux-v46.js','/recommendation-data-v46.json','/daily-catalog-v46.json'];
for(let index=0;index<routes.length;index+=3)await Promise.all(routes.slice(index,index+3).map(async route=>{const response=await fetch(origin+route,{signal:AbortSignal.timeout(60000)});assert.equal(response.status,200,route);const body=await response.text();if(route.endsWith('/')){assert.match(body,/ux-v46.css/,route);assert.ok(body.includes('noindex'),route+' must stay nonindexable');}}));
const books=await(await fetch(origin+'/api/v1/books')).json();assert.equal(books.libraryUrl,null,'owner has not assigned book platform URL');
const recovery=await(await fetch(origin+'/api/v1/auth/recovery')).json();assert.equal(recovery.mode,'local');
console.log('PASS: 3 locale catalogs, 18 book access pages, widget syntax, 13 local HTTP routes, noindex and unconfigured book URL.');
console.log('Home HTML bytes: '+fs.statSync(path.join(dist,'index.html')).size+' (previous audit: 896959).');
