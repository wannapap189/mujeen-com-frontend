import fs from 'node:fs';
import path from 'node:path';

const esc = value => String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const edits = [
  {
    id: null, image: 'temple-v42/thep-sian-approved.jpg',
    previous: ['temple-v32/temple-deity-angle.webp'],
    alt: ['เทพเซียนพนันหน้าป้ายวิหารเซียนมันตระสยาม ภาพปรับแต่งจากต้นฉบับ', 'Thep Sian Phanan before the Muntra Siam sign, edited from the original image', 'Muntra Siam 仙殿牌匾前的神像，依原始影像修飾'],
    caption: ['ภาพปรับแต่งจากรายการมันตระสยาม · ต้นฉบับเผยแพร่ 16 พฤษภาคม 2569', 'Edited from Muntra Siam footage · Original published 16 May 2026', '依 Muntra Siam 節目影像修飾 · 原片發布於2026年5月16日']
  },
  {
    id: 'ajarn-khaek-maoshan-lineage', image: 'temple-v42/ajarn-khaek-portrait.webp',
    previous: ['temple-v29/ajarn-khaek-maoshan-lineage.webp'],
    alt: ['อ.แขก มันตระสยามขณะให้คำอธิบายในรายการ', 'Ajarn Khaek Muntra Siam speaking in his programme', 'Ajarn Khaek Muntra Siam 在節目中講解'],
    caption: ['ภาพจากรายการมันตระสยาม · เผยแพร่ 3 พฤษภาคม 2568', 'Muntra Siam programme footage · Published 3 May 2025', 'Muntra Siam 節目影像 · 發布於2025年5月3日']
  },
  {
    id: 'muntra-siam-courtyard-stars', image: 'temple-v42/courtyard-deities-daylight.webp',
    previous: ['temple-v37/courtyard-deities-daylight.webp'],
    alt: ['องค์เทพหน้าป้ายวิหารเซียนมันตระสยามในแสงกลางวัน', 'Deity statues before the Muntra Siam temple sign in daylight', '日光下的神像與 Muntra Siam 仙殿牌匾'],
    caption: ['องค์เทพจากรายการมันตระสยาม · เผยแพร่ 16 พฤษภาคม 2569', 'Deity statues in Muntra Siam footage · Published 16 May 2026', 'Muntra Siam 節目中的神像 · 發布於2026年5月16日']
  },
  {
    id: 'muntra-siam-offerings-guide', image: 'temple-v42/oranges-oil-rice.jpg',
    previous: ['temple-v39/courtyard-deities-wide.webp', 'temple-v31/muntra-siam-offerings-guide.webp'],
    alt: ['ภาพประกอบส้มถวาย ตะเกียงน้ำมัน และข้าวสารในบรรยากาศอบอุ่น', 'Illustration of mandarin orange offerings, an oil lamp and uncooked rice', '橘子供品、油燈與白米的示意圖'],
    caption: ['ภาพประกอบสิ่งถวาย จัดทำโดย MUJEEN ด้วย AI', 'An editorial illustration of offerings, created by MUJEEN with AI', 'MUJEEN 使用 AI 製作的供品示意圖']
  },
  {
    id: 'muntra-siam-star-walking-ritual', image: 'temple-v42/ritual-hall-approved.jpg',
    previous: ['temple-v29/muntra-siam-star-walking-ritual.webp'],
    alt: ['ภาพประกอบบรรยากาศลานเตรียมพิธี โคมเหลือง และเครื่องบูชาที่วิหารเซียนมันตระสยาม', 'An edited illustration of the ceremonial hall, yellow lanterns and offerings at Muntra Siam temple', 'Muntra Siam 仙殿準備儀式的場地、黃燈籠與供品之修飾示意圖'],
    caption: ['ภาพประกอบบรรยากาศเตรียมพิธี ปรับแต่งจากรายการมันตระสยาม เผยแพร่ 14 พฤศจิกายน 2569', 'An edited illustration of ritual preparations, based on Muntra Siam footage published 14 November 2026', '依2026年11月14日發布的 Muntra Siam 影像修飾之儀式準備示意圖']
  },
  {
    id: 'muntra-siam-thirty-million-story', image: 'temple-v42/jeab-family-news.jpg',
    previous: ['people-faith-v41/jeab-family-news.jpg'],
    alt: ['คุณเจี๊ยบและครอบครัวร่วมทำบุญกับ อ.แขก ในภาพข่าวเดลินิวส์', 'Khun Jeab and her family contributing with Ajarn Khaek in the Dailynews photograph', 'Dailynews 照片中的 Khun Jeab 家人與 Ajarn Khaek'],
    caption: ['ภาพจากข่าวเดลินิวส์ · พฤศจิกายน 2568', 'Photograph from Dailynews reporting · November 2025', '圖片來源：Dailynews · 2025年11月報道']
  },
  {
    id: 'muntra-siam-first-visit', image: 'temple-v43/courtyard-first-visit.jpg', width: 1920, height: 955,
    previous: ['temple-v42/courtyard-first-visit.webp', 'temple-v39/courtyard-deities-front.webp', 'temple-v37/temple-deities-group.webp'],
    alt: ['ลานสักการะด้านหน้าวิหารเซียนมันตระสยาม พร้อมองค์เทพและป้ายชื่อวิหาร', 'The front worship courtyard at Muntra Siam temple, with its deity statues and name sign', 'Muntra Siam 仙殿前方的禮敬庭院、神像與牌匾'],
    caption: ['ภาพลานสักการะจากรายการมันตระสยาม · ปรับแสงสีและจัดกรอบจากภาพจริง · ต้นฉบับเผยแพร่ 2 สิงหาคม 2569', 'The worship courtyard in Muntra Siam footage, colour-corrected and reframed from the original · Published 2 August 2026', 'Muntra Siam 節目中的禮敬庭院，保留原照並調整色調與取景 · 原片發布於2026年8月2日']
  }
];

export function applyTempleVisuals() {
  for (const edit of edits) {
    if (!fs.existsSync(path.join('dist/assets', edit.image))) throw Error('Missing reviewed image: ' + edit.image);
  }
  const sourceFile = 'articles-v29-temple.json';
  const source = JSON.parse(fs.readFileSync(sourceFile, 'utf8'));
  for (const edit of edits.filter(e => e.id)) {
    const article = source.find(a => a.id === edit.id);
    if (!article) throw Error('Missing temple article: ' + edit.id);
    Object.assign(article, {image: edit.image, imageAlt: edit.alt, imageCaption: edit.caption});
    if (article.caption) article.caption = edit.caption;
  }
  fs.writeFileSync(sourceFile, JSON.stringify(source, null, 2) + '\n');

  for (const [i, locale] of ['', 'en', 'zh'].entries()) {
    const file = path.join('dist', locale, 'data.json');
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    for (const article of data.articles) {
      const edit = edits.find(e => e.id === article.id || e.previous.includes(article.image) || e.image === article.image);
      if (edit) Object.assign(article, {image: edit.image, imageAlt: edit.alt[i], caption: edit.caption[i]});
    }
    fs.writeFileSync(file, JSON.stringify(data));
  }

  const files = fs.readdirSync('dist', {recursive: true}).filter(f => f.endsWith('.html'));
  let changed = 0;
  for (const relative of files) {
    const file = path.join('dist', relative);
    const normalized = relative.replaceAll('\\', '/');
    const locale = normalized.startsWith('en/') ? 1 : normalized.startsWith('zh/') ? 2 : 0;
    let html = fs.readFileSync(file, 'utf8');
    const original = html;
    for (const edit of edits) for (const previous of edit.previous) html = html.replaceAll(previous, edit.image);
    html = html.replace(/<img\b[^>]*>/g, tag => {
      const edit = edits.find(e => tag.includes('/assets/' + e.image));
      if (!edit) return tag;
      tag = tag.replace(/\balt="[^"]*"/, `alt="${esc(edit.alt[locale])}"`);
      if (edit.width) tag = tag.replace(/\bwidth="[^"]*"/, `width="${edit.width}"`).replace(/\bheight="[^"]*"/, `height="${edit.height}"`);
      return tag;
    });
    html = html.replace(/<figure\b[^>]*>[\s\S]*?<\/figure>/g, figure => {
      const edit = edits.find(e => figure.includes('/assets/' + e.image));
      if (!edit) return figure;
      return figure.replace(/<figcaption[^>]*>[\s\S]*?<\/figcaption>/, `<figcaption>${esc(edit.caption[locale])}</figcaption>`);
    });
    if (/\/assets\/temple-v4[23]\//.test(html)) {
      html = html.replace(/<link\b[^>]*href="\/temple-visuals-v42\.css(?:\?[^"]*)?"[^>]*>/g, '');
      html = html.replace('</head>', '<link rel="stylesheet" href="/temple-visuals-v42.css"></head>');
    }
    if (html !== original) {fs.writeFileSync(file, html); changed++;}
  }

  fs.writeFileSync('dist/temple-visuals-v42.css', `
/* Keep the entire real subject visible; the image is never enlarged beyond its frame. */
.temple-story-v29 img[src*="/temple-v42/"]{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:contain;background:#f2e4d7}
.reader-image:has(img[src*="/temple-v42/"]){border:1px solid #dfb8bd;border-radius:20px;overflow:hidden;background:#fff8ed}
.reader-image img[src*="/temple-v42/"]{display:block;width:100%;height:auto;max-height:none;object-fit:contain}
.reader-image:has(img[src*="/temple-v42/"]) figcaption{padding:12px 18px;line-height:1.7}
.temple-story-v29 img[src*="/temple-v43/"]{display:block;width:100%;height:auto;aspect-ratio:1920/955;object-fit:contain;background:#f2e4d7}
.reader-image:has(img[src*="/temple-v43/"]){border:1px solid #dfb8bd;border-radius:20px;overflow:hidden;background:#fff8ed}
.reader-image img[src*="/temple-v43/"]{display:block;width:100%;height:auto;max-height:none;object-fit:contain;filter:none}
.reader-image:has(img[src*="/temple-v43/"]) figcaption{padding:12px 18px;line-height:1.7}
img[src$="/temple-v42/jeab-family-news.jpg"]{filter:brightness(1.035) saturate(1.04)}
img[src$="/temple-v42/ajarn-khaek-portrait.webp"]{filter:brightness(1.28) contrast(.98) saturate(.83)}
img[src$="/temple-v42/courtyard-deities-daylight.webp"]{filter:brightness(1.045) contrast(1.08) saturate(1.15)}
.temple-feature-v28 img[src*="/temple-v42/"],.temple-hero-image-v30 img[src*="/temple-v42/"]{height:auto;object-fit:contain;aspect-ratio:16/9}
@media(max-width:680px){.reader-image:has(img[src*="/temple-v42/"]){border-radius:14px}}
`);
  console.log(`Temple visuals v42: ${edits.length} assets, ${changed} pages, three languages; local build only.`);
}

export {edits as templeVisuals};
