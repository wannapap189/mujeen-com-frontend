import fs from 'node:fs';
import path from 'node:path';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
export function addCollectionBridge(){
 const config=JSON.parse(fs.readFileSync('collection-bridge-v39.json','utf8'));
 const groups=config.categories.filter(c=>c.enabled&&config.items.some(p=>p.enabled&&p.category===c.id));
 for(const [i,lang]of ['th','en','zh'].entries()){
  const L=a=>a[i],prefix=i?'/'+lang:'',file=path.join('dist',prefix,'collection-services/index.html');let html=fs.readFileSync(file,'utf8');
  const catalog=config.catalogUrl;
  const body=`<section class="wrap section collection-bridge-v39" data-collection-bridge><div class="collection-intro-v39"><span class="eyebrow">DISCOVER HERE · SHOP WITH MUJEEN</span><h2>${L(['เรื่องราวที่คุณผูกพัน<br>สู่งานที่อยากเก็บไว้ใกล้ตัว','From a story you connect with<br>to a piece you want to keep.','從心有共鳴的故事<br>找到想珍藏的作品。'])}</h2><p>${L(['รู้จักความหมายและที่มาของแต่ละองค์ที่นี่ แล้วดูรุ่น รายละเอียดสินค้า ราคา และการสั่งซื้อที่เว็บไซต์แบรนด์ MUJEEN','Explore the stories and meaning here. Visit the MUJEEN brand website for editions, product details, prices and orders.','在這裡了解故事與寓意，再到 MUJEEN 品牌網站查看版本、商品詳情、價格及訂購方式。'])}</p></div>${groups.map(group=>`<div class="collection-category-v39" id="collection-${group.id}"><h3>${L(group.label)}</h3><div class="collection-grid-v39">${config.items.filter(p=>p.enabled&&p.category===group.id).map(p=>{if(!fs.existsSync('dist/assets/'+p.image))throw Error('Missing collection art '+p.image);const target=p.brandUrl||catalog;if(new URL(target).origin!==config.brandOrigin)throw Error('Collection links must go to the MUJEEN brand catalog');return `<article><a href="${prefix}/articles/${p.article}/"><img src="/assets/${p.image}" alt="${esc(L(p.name))}" width="1080" height="1080" loading="lazy"></a><div><h4>${esc(L(p.name))}</h4><a class="text-link" href="${prefix}/articles/${p.article}/">${L(['อ่านเรื่องและความหมาย','Story & meaning','故事與寓意'])} ↗</a><a class="text-link" href="${esc(target)}" target="_blank" rel="noopener">${L(['ดูสินค้าที่เว็บแบรนด์','View the brand collection','前往品牌商品頁'])} ↗</a></div></article>`;}).join('')}</div></div>`).join('')}<div class="collection-brand-v39"><div><strong>MUJEEN · mujeen.co.th</strong><p>${L(['รายละเอียดสินค้าและการสั่งซื้อจากเว็บไซต์แบรนด์หลัก','Product details and orders on the official brand website.','商品詳情與訂購，請前往品牌官方網站。'])}</p></div><a class="button" href="${catalog}" target="_blank" rel="noopener">${L(['ชมคอลเลกชันที่เว็บแบรนด์','Explore the brand collection','探索品牌系列'])} ↗</a></div></section>`;
  html=html.replace(/<section class="wrap section collection-bridge-v39"[\s\S]*?<\/section>/,'');
  html=html.replace(/(<section class="page-intro wrap">[\s\S]*?<\/section>)/,`$1${body}`);
  html=html.replace(/(<section class="page-intro wrap">[\s\S]*?<h1>)[\s\S]*?<\/h1>/,`$1${L(['คอลเลกชัน MUJEEN<br><em>เริ่มจากเรื่องราวที่คุณผูกพัน</em>','MUJEEN collections<br><em>Start with a story that speaks to you.</em>','MUJEEN 系列<br><em>從心有共鳴的故事開始</em>'])}</h1>`);
  if(!html.includes('href="/review-v39.css"'))html=html.replace('</head>','<link rel="stylesheet" href="/review-v39.css"></head>');
  fs.writeFileSync(file,html);
 }
 console.log('Collection bridge: curated stories link to the brand catalog; unlaunched categories remain hidden.');
}
