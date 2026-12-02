import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
const preview='https://mujeen-com-design-20261115.enjoyableheath1.chatgpt.site';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const json=s=>JSON.stringify(s).replaceAll('<','\\u003c');
const plain=s=>s.replace(/<br\s*\/?\s*>/g,' ').replace(/<[^>]+>/g,'').replaceAll('&amp;','&').replaceAll('&quot;','"').replace(/\s+/g,' ').trim();
export function applySeo(){
 const origin=(process.env.MUJEEN_PUBLIC_ORIGIN||preview).replace(/\/$/,'');
 const parsed=new URL(origin);if(parsed.protocol!=='https:'||parsed.pathname!=='/'||parsed.search||parsed.hash)throw Error('SEO origin must be an HTTPS origin');
 const indexable=process.env.MUJEEN_ALLOW_INDEXING==='1';
 if(indexable&&origin===preview)throw Error('Do not index the duplicate design preview; configure the production domain first');
 const files=fs.readdirSync('dist',{recursive:true}).filter(p=>p.endsWith('.html'));
 const articles=['','en/','zh/'].map(p=>JSON.parse(fs.readFileSync('dist/'+p+'data.json','utf8')).articles);
 const sitemap=[];
 const clips=JSON.parse(fs.readFileSync('dist/teacher-clips-v29.json','utf8'));
 const templeStories=JSON.parse(fs.readFileSync('articles-v29-temple.json','utf8'));
 const faithArticleIds=new Set(JSON.parse(fs.readFileSync('articles-v41-faith-people.json','utf8')).map(a=>a.id));
 const newArticleIds=new Set(['articles-v21-life.json','articles-v21-journeys.json','articles-v22-deities.json','articles-v23-symbols-customs.json','articles-v24-festivals-collecting.json','articles-v25-people.json','articles-v29-world.json','articles-v29-thailand.json','articles-v29-temple.json','articles-v39-community.json','articles-v41-faith-people.json'].flatMap(f=>JSON.parse(fs.readFileSync(f,'utf8')).map(a=>a.id)));
 for(const file of files){const normalized=file.replaceAll('\\','/'),route='/'+normalized.replace(/index.html$/,'');const locale=route.startsWith('/en/')?1:route.startsWith('/zh/')?2:0,language=['th','en','zh-Hant'][locale],unprefixed=route.replace(/^\/(en|zh)\//,'/');
  const url=origin+route,privateRoute=/^\/(saved|my-mujeen|compare|passport|lottery)\//.test(unprefixed),robots=indexable&&!privateRoute?'index,follow,max-image-preview:large':'noindex,follow';
  let html=fs.readFileSync(path.join('dist',file),'utf8');
  // Re-running metadata generation keeps one canonical set and preserves page content.
  html=html.replace(/<meta property="og:[^"]+"[^>]*>/g,'').replace(/<meta name="twitter:[^"]+"[^>]*>/g,'').replace(/<link rel="alternate" hreflang=[^>]*>/g,'').replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g,'');
  const a=articles[locale].find(a=>unprefixed==='/articles/'+a.id+'/'),tarotCard=unprefixed.match(/^\/tarot\/card\/(\d{2})\/$/),reflection=unprefixed.match(/^\/reflections\/(\d{2})\/$/);
  const oracleCard=unprefixed.match(/^\/tarot\/oracle\/(\d{2})\/$/);
  const templeHub=unprefixed==='/journeys/muntra-siam/';
  const image=origin+'/assets/'+(a?.image||(oracleCard?`oracle52/front-${oracleCard[1]}.webp`:templeHub?'temple-v42/thep-sian-approved.jpg':reflection?`reflections-v27/${['th','en','zh'][locale]}-${reflection[1]}-og.webp`:tarotCard?`tarot-social-v26/${tarotCard[1]}.webp`:'sanctuary-paper-v6.png'));
  const main=html.match(/<main id="main">([\s\S]*?)<\/main>/)?.[1]||'',heading=plain(main.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1]||'MUJEEN');
  const title=(a?.title||(templeHub?['วิหารเซียนมันตระสยาม ปทุมธานี: ขอพร วิธีไหว้ และเต๋าเหมาซาน','Muntra Siam Temple, Pathum Thani: Worship, Offerings & Visitor Guide','泰國 Muntra Siam 仙殿：祈福、供品與茅山風水參訪指南'][locale]:heading))+(heading==='MUJEEN'?'':' | MUJEEN'),description=a?.desc||(templeHub?['รู้จักวิหารเซียนมันตระสยาม ลาดหลุมแก้ว ปทุมธานี ขอพรอย่างไร ถวายอะไร และฮวงจุ้ยเต๋าเหมาซานเกี่ยวกับดวงดาวอย่างไร พร้อมคลิป อ.แขก มันตระสยาม และช่องทางสอบถามก่อนเดินทาง','Plan a visit to Muntra Siam temple in Pathum Thani, Thailand. Explore offerings, devotional figures and Ajarn Khaek Muntra Siam’s Maoshan teachings, with original excerpts and visitor enquiries.','認識泰國巴吞他尼 Muntra Siam 仙殿：祈福方式、供品、神祇與茅山風水，附 Ajarn Khaek Muntra Siam 原聲片段及行前查詢。'][locale]:plain(main.split('</h1>')[1]?.match(/<p[^>]*>([\s\S]*?)<\/p>/)?.[1]||'MUJEEN · Wisdom for everyday life.'));
  html=html.replace(/<title>.*?<\/title>/,`<title>${esc(title)}</title>`).replace(/<meta name="description" content="[^"]*">/,`<meta name="description" content="${esc(description)}">`);
  const alternates=[['th',''],['en','/en'],['zh-Hant','/zh'],['x-default','']].map(([l,p])=>`<link rel="alternate" hreflang="${l}" href="${origin+p+unprefixed}">`).join('');
  const schema=[{'@context':'https://schema.org','@type':'WebPage','@id':url+'#webpage',url,name:title,description,inLanguage:language,isPartOf:{'@type':'WebSite','@id':origin+'/#website',name:'MUJEEN',url:origin+'/'}}];
  const visibleClips=new Set([...html.matchAll(/data-teacher-clip="([^"]+)"/g)].map(m=>m[1]));
  for(const clip of clips.filter(c=>visibleClips.has(c.id)))schema.push({'@context':'https://schema.org','@type':'VideoObject','@id':url+'#video-'+clip.id,name:clip.title[locale],description:clip.context?.[locale]||clip.title[locale],thumbnailUrl:[origin+clip.poster],contentUrl:origin+clip.video,uploadDate:'2026-11-17',duration:'PT'+clip.duration+'S',inLanguage:'th',caption:Object.entries(clip.tracks).map(([inLanguage,track])=>({'@type':'MediaObject',contentUrl:origin+track,inLanguage,encodingFormat:'text/vtt'})),isBasedOn:clip.sources.map(s=>s.url),publisher:{'@type':'Organization',name:'MUJEEN'}});
  if(templeHub){
   const base=origin+['','/en','/zh'][locale];schema[0]['@type']='CollectionPage';
   schema[0].mainEntity={'@type':'ItemList',itemListElement:templeStories.map((story,n)=>({'@type':'ListItem',position:n+1,name:story.title[locale],url:base+'/articles/'+story.id+'/'}))};
   schema.push({'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'MUJEEN',item:base+'/'},{'@type':'ListItem',position:2,name:['เส้นทางศรัทธาในประเทศไทย','Thailand journeys','泰國信仰之旅'][locale],item:base+'/journeys/thailand/'},{'@type':'ListItem',position:3,name:['วิหารเซียนมันตระสยาม','Muntra Siam temple','Muntra Siam 仙殿'][locale],item:url}]});
  }
  if(unprefixed==='/articles/category/people/'||unprefixed==='/stories/muntra-siam/'){
   const base=origin+['','/en','/zh'][locale];schema[0]['@type']='CollectionPage';
   const profiles=articles[locale].filter(a=>a.storyGroup&&(unprefixed!=='/stories/muntra-siam/'||a.storyGroup==='thai')).sort((a,b)=>(b.sourcePublicationDate||'').localeCompare(a.sourcePublicationDate||''));
   schema[0].mainEntity={'@type':'ItemList',numberOfItems:profiles.length,itemListElement:profiles.map((a,n)=>({'@type':'ListItem',position:n+1,name:a.title,url:base+'/articles/'+a.id+'/'}))};
  }
  if(a)schema.push({'@context':'https://schema.org','@type':'Article','@id':url+'#article',headline:a.title,description:a.desc,image:[image],inLanguage:language,datePublished:faithArticleIds.has(a.id)?'2026-11-18':newArticleIds.has(a.id)?'2026-11-17':'2026-11-16',dateModified:faithArticleIds.has(a.id)?'2026-11-18':'2026-11-17',author:{'@type':'Organization',name:'MUJEEN',url:'https://www.mujeen.co.th/'},publisher:{'@type':'Organization',name:'MUJEEN',url:'https://www.mujeen.co.th/',logo:{'@type':'ImageObject',url:origin+'/assets/mujeen-logo.svg'}},mainEntityOfPage:url,articleSection:a.category,citation:a.sources?.map(s=>s[1])||[]},{'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'MUJEEN',item:origin+(locale===0?'/':locale===1?'/en/':'/zh/')},{'@type':'ListItem',position:2,name:['คลังความรู้','Journal','知識庫'][locale],item:origin+(locale===0?'':locale===1?'/en':'/zh')+'/articles/'},{'@type':'ListItem',position:3,name:a.title,item:url}]});
  html=html.replace(/<meta name="robots" content="[^"]*">/,`<meta name="robots" content="${robots}">`).replace(/<link rel="canonical"[^>]*>/g,'').replace('</head>',`<link rel="canonical" href="${url}">${alternates}<meta property="og:type" content="${a?'article':'website'}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${image}"><meta property="og:site_name" content="MUJEEN"><meta name="twitter:card" content="summary_large_image"><script type="application/ld+json">${json(schema)}</script></head>`);
  html=html.replace(/(href|src)="(\/[^"?]+\.(?:css|js))(?:\?[^\"]*)?"/g,(_,attr,p)=>{const asset=path.join('dist',p);return `${attr}="${p}?v=${createHash('sha256').update(fs.readFileSync(asset)).digest('hex').slice(0,10)}"`});
  fs.writeFileSync(path.join('dist',file),html);
  if(!privateRoute)sitemap.push(`<url><loc>${esc(url)}</loc><lastmod>2026-11-17</lastmod></url>`);
 }
 fs.writeFileSync('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+sitemap.join('')+'</urlset>');
 fs.writeFileSync('dist/robots.txt','User-agent: *\nAllow: /\n'+(indexable?'Sitemap: '+origin+'/sitemap.xml\n':'# Design preview: all pages carry noindex. Submit the production sitemap after launch.\n'));
 console.log(`SEO: ${files.length} pages, ${articles[0].length} articles, indexing ${indexable?'enabled':'disabled for design preview'}`);
}
