import fs from 'node:fs';
import path from 'node:path';

const asset = '/assets/temple-v44/temple-night-banner.jpg';
const stylesheet = '/temple-night-banner-v44.css';
const copies = [
  { locale: '', alt: 'ภาพประกอบวิหารเซียนมันตระสยามยามค่ำ โคมเหลืองและแสงตะเกียงทอดไปสู่ลานสักการะ', caption: 'ภาพประกอบบรรยากาศยามค่ำ · MUJEEN', button: 'สอบถามการเยี่ยมวิหาร ↗' },
  { locale: 'en', alt: 'An illustration of Muntra Siam temple at dusk, with yellow lanterns and a lamplit path towards the worship courtyard', caption: 'An illustration of the temple at dusk · MUJEEN', button: 'Enquire about a visit ↗' },
  { locale: 'zh', alt: 'Muntra Siam 仙殿夜色示意圖，黃燈籠與燈火照亮通往禮敬庭院的道路', caption: '仙殿夜色氛圍示意圖 · MUJEEN', button: '詢問仙殿參訪 ↗' }
];

export function addTempleNightBanner() {
  if (!fs.existsSync(path.join('dist', asset))) throw Error('Missing approved temple night banner');
  for (const copy of copies) {
    const file = path.join('dist', copy.locale, 'journeys/muntra-siam/index.html');
    let html = fs.readFileSync(file, 'utf8');
    const sectionPattern = /<section\b[^>]*\bid="visit"[^>]*>[\s\S]*?<\/section>/;
    const original = html.match(sectionPattern)?.[0];
    if (!original) throw Error(`Missing visit section: ${file}`);
    const figure = `<figure class="temple-night-banner-v44" id="temple-night-banner"><img src="${asset}" width="1672" height="941" alt="${copy.alt}" loading="lazy" decoding="async"><figcaption>${copy.caption}</figcaption></figure>`;
    const buttonPattern = /(<a\b[^>]*class="button"[^>]*>)[\s\S]*?(<\/a>)/;
    if (!buttonPattern.test(original)) throw Error(`Missing visit enquiry button: ${file}`);
    const visit = original
      .replace(/<figure\b[^>]*class="temple-night-banner-v44"[^>]*>[\s\S]*?<\/figure>/g, '')
      .replace(/^(<section\b[^>]*>)/, `$1${figure}`)
      .replace(buttonPattern, `$1${copy.button}$2`);
    html = html.replace(sectionPattern, visit)
      .replace(/<link\b[^>]*href="\/temple-night-banner-v44\.css(?:\?[^"\s]*)?"[^>]*>/g, '')
      .replace('</head>', `<link rel="stylesheet" href="${stylesheet}"></head>`);
    fs.writeFileSync(file, html);
  }
  fs.writeFileSync(path.join('dist', stylesheet), `
.temple-visit-v28 .temple-night-banner-v44 {
  grid-column: 1 / -1;
  min-width: 0;
  margin: 0;
  scroll-margin-top: 120px;
}
.temple-night-banner-v44 img {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 1672 / 941;
  border: 1px solid #d4b16a;
  border-radius: 24px;
  box-sizing: border-box;
}
.temple-night-banner-v44 figcaption {
  margin-top: .75rem;
  color: #f5d9df;
  font-size: .875rem;
  line-height: 1.7;
}
@media (max-width: 600px) {
  .temple-night-banner-v44 img { border-radius: 16px; }
  .temple-visit-v28 .temple-night-banner-v44 { scroll-margin-top: 96px; }
}
`);
  console.log('Added the approved night banner before the visit enquiry in all three languages.');
}
