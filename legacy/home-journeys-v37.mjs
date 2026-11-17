import fs from 'node:fs';
import path from 'node:path';

function sectionRange(html, marker) {
  const at = html.indexOf(marker);
  if (at < 0) throw new Error('Missing homepage section: ' + marker);
  const start = html.lastIndexOf('<section', at);
  const tags = /<\/?section\b[^>]*>/g;
  tags.lastIndex = start;
  let depth = 0;
  for (let match; (match = tags.exec(html));) {
    depth += match[0].startsWith('</') ? -1 : 1;
    if (!depth) return [start, tags.lastIndex];
  }
  throw new Error('Unclosed homepage section: ' + marker);
}

// Keep the international destination library available as a quiet secondary link.
// MUJEEN's temple, collection and member experience retain the homepage emphasis.
export function featureHomeJourneys() {
  for (const [index, lang] of ['th', 'en', 'zh'].entries()) {
    const L = values => values[index];
    const prefix = index ? '/' + lang : '';
    const homePath = path.join('dist', prefix, 'index.html');
    const section = `<section class="wrap discovery-invitation-v32 home-journeys-v37" id="journeys" aria-labelledby="home-journeys-title">
      <div class="home-journeys-heading-v37"><span class="eyebrow">MUJEEN · AROUND THE WORLD</span><h2 id="home-journeys-title">${L(['สำรวจสถานที่มูในไทยและทั่วโลก', 'Explore sacred places in Thailand and beyond', '探索泰國與世界的祈福之地'])}</h2><p>${L(['รู้จักเรื่องราวและธรรมเนียมของแต่ละแห่ง ก่อนเลือกเส้นทางที่อยากไป', 'Discover the stories and customs before choosing your next journey.', '先認識各地的故事與習俗，再選擇想走的旅程。'])}</p></div>
      <nav class="home-journeys-links-v38" aria-label="${L(['เลือกสถานที่มูที่สนใจ', 'Explore sacred destinations', '選擇祈福地點'])}"><a class="text-link" href="${prefix}/journeys/thailand/">${L(['ประเทศไทย', 'Thailand', '泰國'])} ↗</a><a class="text-link" href="${prefix}/journeys/world/">${L(['ทั่วโลก', 'Around the world', '世界各地'])} ↗</a></nav>
    </section>`;
    let home = fs.readFileSync(homePath, 'utf8');
    const [start, end] = sectionRange(home, 'discovery-invitation-v32');
    home = home.slice(0, start) + home.slice(end);
    const [communityStart] = sectionRange(home, 'class="community-strip wrap"');
    home = home.slice(0, communityStart) + section + home.slice(communityStart);
    let hasStylesheet = false;
    home = home.replace(/<link\b[^>]*href="\/home-journeys-v37\.css(?:\?[^"<>]*)?"[^>]*>/g, tag => {
      if (hasStylesheet) return '';
      hasStylesheet = true;
      return tag;
    });
    if (!hasStylesheet) home = home.replace('</head>', '<link rel="stylesheet" href="/home-journeys-v37.css"></head>');
    fs.writeFileSync(homePath, home);
  }
  console.log('Homepage: a compact destination link near the end, after the MUJEEN collection and passport.');
}
