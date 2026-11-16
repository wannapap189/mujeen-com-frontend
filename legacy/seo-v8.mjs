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
 const newArticleIds=new Set(['articles-v21-life.json','articles-v21-journeys.json','articles-v22-deities.json','articles-v23-symbols-customs.json','articles-v24-festivals-collecting.json','articles-v25-people.json'].flatMap(f=>JSON.parse(fs.readFileSync(f,'utf8')).map(a=>a.id)));
 for(const file of files){const normalized=file.replaceAll('\\','/'),route='/'+normalized.replace(/index.html$/,'');const locale=route.startsWith('/en/')?1:route.startsWith('/zh/')?2:0,language=['th','en','zh-Hant'][locale],unprefixed=route.replace(/^\/(en|zh)\//,'/');
  const url=origin+route,privateRoute=/^\/(saved|my-mujeen|compare|passport|lottery)\//.test(unprefixed),robots=indexable&&!privateRoute?'index,follow,max-image-preview:large':'noindex,follow';
  let html=fs.readFileSync(path.join('dist',file),'utf8');
  const a=articles[locale].find(a=>unprefixed==='/articles/'+a.id+'/'),tarotCard=unprefixed.match(/^\/tarot\/card\/(\d{2})\/$/);
  const image=origin+'/assets/'+(a?.image||(tarotCard?`tarot-social-v26/${tarotCard[1]}.webp`:'sanctuary-paper-v6.png'));
  const main=html.match(/<main id="main">([\s\S]*?)<\/main>/)?.[1]||'',heading=plain(main.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1]||'MUJEEN');
  const title=(a?.title||heading)+(heading==='MUJEEN'?'':' | MUJEEN'),description=a?.desc||plain(main.split('</h1>')[1]?.match(/<p[^>]*>([\s\S]*?)<\/p>/)?.[1]||'MUJEEN · Wisdom for everyday life.');
  html=html.replace(/<title>.*?<\/title>/,`<title>${esc(title)}</title>`).replace(/<meta name="description" content="[^"]*">/,`<meta name="description" content="${esc(description)}">`);
  const alternates=[['th',''],['en','/en'],['zh-Hant','/zh'],['x-default','']].map(([l,p])=>`<link rel="alternate" hreflang="${l}" href="${origin+p+unprefixed}">`).join('');
  const schema=[{'@context':'https://schema.org','@type':'WebPage','@id':url+'#webpage',url,name:title,description,inLanguage:language,isPartOf:{'@type':'WebSite','@id':origin+'/#website',name:'MUJEEN',url:origin+'/'}}];
  if(a)schema.push({'@context':'https://schema.org','@type':'Article','@id':url+'#article',headline:a.title,description:a.desc,image:[image],inLanguage:language,datePublished:newArticleIds.has(a.id)?'2026-11-17':'2026-11-16',dateModified:'2026-11-17',author:{'@type':'Organization',name:'MUJEEN',url:'https://www.mujeen.co.th/'},publisher:{'@type':'Organization',name:'MUJEEN',url:'https://www.mujeen.co.th/',logo:{'@type':'ImageObject',url:origin+'/assets/mujeen-logo.svg'}},mainEntityOfPage:url,articleSection:a.category,citation:a.sources?.map(s=>s[1])||[]},{'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'MUJEEN',item:origin+(locale===0?'/':locale===1?'/en/':'/zh/')},{'@type':'ListItem',position:2,name:['คลังความรู้','Journal','知識庫'][locale],item:origin+(locale===0?'':locale===1?'/en':'/zh')+'/articles/'},{'@type':'ListItem',position:3,name:a.title,item:url}]});
  html=html.replace(/<meta name="robots" content="[^"]*">/,`<meta name="robots" content="${robots}">`).replace(/<link rel="canonical"[^>]*>/g,'').replace('</head>',`<link rel="canonical" href="${url}">${alternates}<meta property="og:type" content="${a?'article':'website'}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${image}"><meta property="og:site_name" content="MUJEEN"><meta name="twitter:card" content="summary_large_image"><script type="application/ld+json">${json(schema)}</script></head>`);
  html=html.replace(/(href|src)="(\/[^"?]+\.(?:css|js))(?:\?[^\"]*)?"/g,(_,attr,p)=>{const asset=path.join('dist',p);return `${attr}="${p}?v=${createHash('sha256').update(fs.readFileSync(asset)).digest('hex').slice(0,10)}"`});
  fs.writeFileSync(path.join('dist',file),html);
  if(!privateRoute)sitemap.push(`<url><loc>${esc(url)}</loc><lastmod>2026-11-17</lastmod></url>`);
 }
 fs.writeFileSync('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+sitemap.join('')+'</urlset>');
 fs.writeFileSync('dist/robots.txt','User-agent: *\nAllow: /\n'+(indexable?'Sitemap: '+origin+'/sitemap.xml\n':'# Design preview: all pages carry noindex. Submit the production sitemap after launch.\n'));
 console.log(`SEO: ${files.length} pages, ${articles[0].length} articles, indexing ${indexable?'enabled':'disabled for design preview'}`);
}
