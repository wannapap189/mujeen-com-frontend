import fs from 'node:fs';
import path from 'node:path';

const esc = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const revisions = [
  {
    id: 'sihuhata-ajarn-khaek',
    title: ['สี่หูห้าตาเทพเซียนพนัน คือใคร? ขอพรโชคลาภและไหวพริบ', 'Who is Sihuhata Thep Sian Phanan? Fortune and resourcefulness', 'Sihuhata Thep Sian Phanan 是誰？財運與機智的祈願'],
    desc: ['รู้จักสี่หูห้าตาเทพเซียนพนัน คุณด้านโชคลาภ ไหวพริบ และการเจรจา พร้อมเรื่องเล่าจาก อ.แขก มันตระสยาม และข้อควรรู้ก่อนบูชา', 'Explore the deity’s qualities of fortune, resourcefulness and negotiation in Ajarn Khaek Muntra Siam’s account, with stories and context before worship.', '透過 Ajarn Khaek Muntra Siam 的講解，認識神明在財運、機智與交涉方面的神德，以及敬奉前的故事與背景。']
  },
  {
    id: 'facai-ajarn-khaek',
    title: ['กุมารฟาไฉเทพเซียนพนัน ขอพรเรื่องอะไร? การงานและการเจรจา', 'Kuman Fa Chai Thep Sian Phanan: prayers for work and negotiation', '向 Kuman Fa Chai Thep Sian Phanan 祈求甚麼？工作與交涉'],
    desc: ['กุมารฟาไฉเทพเซียนพนันคือใคร และผู้ศรัทธาขอพรเรื่องอะไร ฟังคำอธิบาย อ.แขก มันตระสยาม เรื่องการงาน การประมูล การต่อรอง และโชคลาภ', 'Who is Kuman Fa Chai Thep Sian Phanan, and what do devotees pray for? Hear Ajarn Khaek Muntra Siam’s account of work, bidding, negotiation and fortune.', 'Kuman Fa Chai Thep Sian Phanan 是誰？從 Ajarn Khaek Muntra Siam 的講解，認識工作、投標、交涉與財運方面的祈願。']
  },
  {
    id: 'immortal-ajarn-khaek',
    title: ['เทพเซียนพนัน คือใคร? ขอพรโชคลาภและการค้า', 'Who is Thep Sian Phanan? Prayers for fortune and business', 'Thep Sian Phanan 是誰？財運與商業的祈願'],
    desc: ['รู้จักเทพเซียนพนัน องค์ประธานวิหารเซียนมันตระสยาม กับความเชื่อเรื่องโชคลาภและการค้า ตามคำอธิบายของ อ.แขก มันตระสยาม', 'Meet Thep Sian Phanan, the central deity at Muntra Siam temple, through Ajarn Khaek Muntra Siam’s explanation of fortune and commerce.', '認識 Muntra Siam 仙殿主神 Thep Sian Phanan，以及 Ajarn Khaek Muntra Siam 所述的財運與商業信仰。']
  },
  {
    id: 'door-gods',
    title: ['เหม่งซึ้ง เทพประตู คือใคร? ความหมายของการคุ้มครองบ้าน', 'Who are Men Shen? Door gods and the protection of the home', '門神是誰？守護家宅的信仰與寓意'],
    desc: ['เหม่งซึ้ง หรือเทพประตู เป็นใคร ทำไมจึงเป็นองค์คู่ รู้จักคติการคุ้มครองบ้านและความหมายของการบูชา ก่อนเลือกองค์ที่เหมาะกับพื้นที่ของคุณ', 'Who are Men Shen, and why are they shown in pairs? Explore beliefs about protecting the home and the meaning of devotion before choosing a pair.', '門神是誰，為何常以一對出現？在選擇造像前，先認識守護家宅的信仰與敬奉寓意。']
  },
  {
    id: 'meaning-before-faith',
    title: ['ก่อนบูชาสี่หูห้าตาเทพเซียนพนัน ควรรู้อะไร?', 'Before worshipping Sihuhata Thep Sian Phanan: what to know', '敬奉 Sihuhata Thep Sian Phanan 前，應先了解甚麼？'],
    desc: ['เริ่มจากคุณของสี่หูห้าตาเทพเซียนพนัน เรื่องโชคลาภ ไหวพริบ และการเจรจา แล้วรู้จักสิ่งที่ควรสอบถามก่อนอัญเชิญองค์บูชา', 'Begin with the deity’s qualities of fortune, resourcefulness and negotiation, then explore what to ask before acquiring a devotional piece.', '從財運、機智與交涉的神德開始，了解供請造像前值得詢問的事項。']
  }
];

const guide = {
  heading: ['คู่มือบูชาสำหรับผู้บูชา', 'A worship guide for devotees', '提供予敬奉者的指引'],
  question: ['จะได้รับคู่มือบูชาแบบละเอียดเมื่อไร?', 'When is the detailed worship guide provided?', '何時會收到詳細敬奉指引？'],
  answer: ['MUJEEN มอบคู่มือบูชาแบบละเอียดให้หลังอัญเชิญองค์บูชา บทความนี้แนะนำเรื่องราว คุณของเทพ และความรู้เบื้องต้น หากมีข้อสงสัยก่อนตัดสินใจ สามารถสอบถามทีมมูจีนได้', 'MUJEEN provides a detailed worship guide after you acquire a devotional piece. This article introduces the deity’s story, attributed qualities and general context. You can ask the team any questions before deciding.', '供請造像後，MUJEEN 會提供詳細敬奉指引。本文介紹神明故事、神德與基本背景；決定前如有疑問，可向團隊查詢。']
};

export function refineEditorialHeadlines() {
  const htmlFiles = fs.readdirSync('dist', {recursive: true}).filter(file => file.endsWith('.html'));
  let pagesUpdated = 0;
  for (const [language, locale] of ['', 'en', 'zh'].entries()) {
    const dataPath = path.join('dist', locale, 'data.json');
    const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
    const replacements = [];
    for (const revision of revisions) {
      const article = data.articles.find(item => item.id === revision.id);
      if (!article) throw Error('Missing article: ' + revision.id);
      for (const key of ['title', 'desc']) {
        if (article[key] !== revision[key][language]) replacements.push([esc(article[key]), esc(revision[key][language])]);
        article[key] = revision[key][language];
      }
      article.faq = (article.faq || []).filter(item => item[0] !== guide.question[language]);
      article.faq.push([guide.question[language], guide.answer[language]]);
    }
    fs.writeFileSync(dataPath, JSON.stringify(data));

    for (const relative of htmlFiles) {
      const route = relative.replaceAll('\\', '/');
      const fileLocale = route.startsWith('en/') ? 'en' : route.startsWith('zh/') ? 'zh' : '';
      if (fileLocale !== locale) continue;
      const file = path.join('dist', relative);
      const original = fs.readFileSync(file, 'utf8');
      let html = original;
      for (const [before, after] of replacements) html = html.replaceAll(before, after);

      const article = revisions.find(item => route === `${locale ? locale + '/' : ''}articles/${item.id}/index.html`);
      if (article) {
        html = html.replace(/<aside class="v8-note deity-guide-v45">[\s\S]*?<\/aside>/g, '')
          .replace(/<details id="deity-guide-faq-v45">[\s\S]*?<\/details>/g, '');
        const note = `<aside class="v8-note deity-guide-v45"><strong>${esc(guide.heading[language])}</strong><p>${esc(guide.answer[language])}</p></aside>`;
        if (!html.includes('<aside class="v10-article-bridge">')) throw Error('Missing collection context: ' + route);
        html = html.replace('<aside class="v10-article-bridge">', note + '<aside class="v10-article-bridge">');
        const faq = `<details id="deity-guide-faq-v45"><summary>${esc(guide.question[language])}</summary><p>${esc(guide.answer[language])}</p></details>`;
        html = html.replace(/(<section class="article-faq"[^>]*>[\s\S]*?)(<\/section>)/, `$1${faq}$2`);
      }
      if (html !== original) { fs.writeFileSync(file, html); pagesUpdated++; }
    }
  }
  console.log(`Refined five article headlines and clarified worship-guide access in ${pagesUpdated} localized pages.`);
}
