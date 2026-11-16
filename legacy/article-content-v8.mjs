import fs from 'node:fs';
import {applyBrandArticles} from './brand-content-v10.mjs';
export const articleRowsV8=[];
const t=row=>{if(!Array.isArray(row)||row.length!==3||row.some(s=>typeof s!=='string'||!s.trim()))throw Error('Article requires three complete languages');articleRowsV8.push(row);return row[0]};
export const newArticleSource=['articles-v8.json','articles-v10.json','articles-v11.json','articles-v12.json','articles-travel-v13.json','articles-v21-life.json','articles-v21-journeys.json','articles-v22-deities.json','articles-v23-symbols-customs.json','articles-v24-festivals-collecting.json','articles-v25-people.json'].flatMap(file=>fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):[]);
export function expandArticles(articles){
 const ids=new Set(articles.map(a=>a.id));
 for(const a of newArticleSource){
  if(typeof a.image!=='string'||/^(?:\/|assets\/)|(?:^|\/)\.\.(?:\/|$)/.test(a.image))throw Error('Use an asset-relative article image path: '+a.id);
  if(!/^[a-z0-9-]+$/.test(a.id)||ids.has(a.id))throw Error('Invalid or duplicate article '+a.id);ids.add(a.id);
  articles.push({id:a.id,title:t(a.title),category:t(a.category),image:a.image,imageAlt:t(a.imageAlt),tags:a.category[0]==='ภูมิปัญญากับชีวิต'?['career','finance']:a.category[0]==='เทพเซียนและความเชื่อ'?['finance','love']:['health','love'],desc:t(a.desc),lead:a.lead?t(a.lead):'',answer:t(a.answer),body:a.sections.map(s=>[t(s.heading),t(s.text)]),checks:a.checks.map(t),faq:a.faq.map(f=>[t(f.q),t(f.a)]),sources:a.sources,caption:t(a.caption||['ภาพประกอบที่สร้างเพื่ออธิบายหัวข้อ ไม่ใช่ภาพสถานที่ พิธี หรือโบราณวัตถุจริง','An illustration created for this topic, not a photograph of a real venue, ceremony or historical object.','为此主题创作的插画，并非真实场所、仪式或历史文物的照片。'])});
 }
 applyBrandArticles(articles,t);
 for(const file of ['legacy-magazine-v19.json','brand-extended-v19.json'])if(fs.existsSync(file))for(const data of JSON.parse(fs.readFileSync(file,'utf8'))){const a=articles.find(a=>a.id===data.id);if(!a)throw Error('Unknown editorial overlay '+data.id);for(const key of ['lead','desc','answer'])if(data[key])a[key]=t(data[key]);if(data.sections)a.body=data.sections.map(s=>[t(s.heading),t(s.text)]);if(data.checks)a.checks=data.checks.map(t);if(data.faq)a.faq=data.faq.map(f=>[t(f.q),t(f.a)])}
 if(fs.existsSync('article-images-v19.json'))for(const item of JSON.parse(fs.readFileSync('article-images-v19.json','utf8'))){const a=articles.find(a=>a.id===item.id);if(!a)throw Error('Unknown image override '+item.id);a.image=item.image;if(item.imageAlt)a.imageAlt=t(item.imageAlt);if(item.caption)a.caption=t(item.caption)}
}
