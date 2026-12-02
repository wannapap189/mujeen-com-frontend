import fs from 'node:fs';
import path from 'node:path';

const root = import.meta.dirname;
const origin = 'https://www.mujeen.com';
const clean = value => String(value).replace(/[\r\n]+/g, ' ').trim();
const label = value => clean(value).replaceAll('[', '\\[').replaceAll(']', '\\]');

export function addLlmsIndex() {
  const {articles} = JSON.parse(fs.readFileSync(path.join(root, 'dist/data.json'), 'utf8'));
  const byId = new Map(articles.map(article => [article.id, article]));
  const appRoutes = {'/devotion/ju-si-hu-ong-ia/': 'JuSiArticle.tsx', '/devotion/siam-si/': 'SiamSi.tsx'};
  function link(title, route, description) {
    const pathname = new URL(route, origin).pathname;
    const exists = appRoutes[pathname]
      ? fs.existsSync(path.join(root, '../apps/frontend/src/components', appRoutes[pathname]))
      : fs.existsSync(path.join(root, 'dist', pathname, 'index.html'));
    if (!exists) throw Error(`Unknown public llms.txt route: ${pathname}`);
    return `- [${label(title)}](${origin}${route}): ${clean(description)}`;
  }
  function article(id) {
    const entry = byId.get(id);
    if (!entry) throw Error(`Missing llms.txt article: ${id}`);
    return link(entry.title, `/articles/${id}/`, entry.desc);
  }
  const sections = [
    '# MUJEEN — Faith, Deities and Stories from Around the World',
    '> MUJEEN (มูจีน) is a Thai, English and Traditional Chinese editorial website about deities, worship, blessings, Chinese cultural traditions and places of faith. Its featured destination is วิหารเซียนมันตระสยาม (Muntra Siam temple) in Pathum Thani, Thailand.',
    'Editorial index updated: 2 December 2026 (Asia/Bangkok). This index reflects the current source and local preview; it is not a statement that the production website has been updated. URLs use the intended canonical domain, www.mujeen.com.',
    'The community and editorial website is intended for www.mujeen.com. The related devotional-art brand and collection website is www.mujeen.co.th. Articles, temple information and enquiries have a different role from the collection catalogue.',
    'Names used on this site: สี่หูห้าตาเทพเซียนพนัน; กุมารฟาไฉเทพเซียนพนัน; เทพเซียนพนัน; จูสี่ฮู้อ่องเอี่ย. MUJEEN is the brand name, not part of these deity names. อ.แขก มันตระสยาม (Ajarn Khaek Muntra Siam) is the teacher featured in the linked explanations and interviews.',
    'Detailed home-worship guides are provided after acquiring a devotional piece. Public articles introduce the deity, its attributed qualities and general context; they do not replace the guide supplied to the devotee.',
    "Worship customs and the qualities attributed to deities are presented within their religious or cultural traditions. Personal experiences and reported stories are attributed to their speakers and original publications; they do not establish guaranteed outcomes. Hong Kong Observatory lunar-date data is distinct from MUJEEN's cultural almanac interpretations. Visit times, ceremony schedules, reservations and available collection editions are confirmed through the team.",
    'Some website artwork is illustrative or edited; captions identify its context. Article source links and original recordings provide further context. This file describes public content and does not grant a licence to reuse images, video or writing.',
    '## Start here and languages',
    [link('MUJEEN ภาษาไทย', '/', 'Thai homepage and featured stories.'), link('MUJEEN English', '/en/', 'English edition.'), link('MUJEEN 繁體中文', '/zh/', 'Traditional Chinese edition.'), link('Discover MUJEEN', '/discover/', 'Explore the editorial topics and features.'), link('คลังความรู้', '/articles/', `${articles.length} articles with source links and category filters. The complete Thai article index appears below.`)].join('\n'),
    '## Greeting cards, oracle cards and Siam Si',
    [
      link('การ์ดอวยพร MUJEEN', '/greetings/', 'Customisable greeting cards for 11 deities, including Guanyin and Ju Si. Each preview includes a deity description and story link. Choose the deity, blessing, colour and card language, or let the site choose; save an image to share.'),
      link('การ์ดเจ้าแม่กวนอิม', '/greetings/?deity=guanyin', 'Open the Guanyin greeting card directly.'),
      link('การ์ดจูสี่ฮู้อ่องเอี่ย', '/greetings/?deity=ju-si', 'Open the Ju Si greeting card directly.'),
      link('ไพ่สี่หูห้าตาเทพเซียนพนัน 52 ใบ', '/tarot/', 'The current MUJEEN oracle deck replaces the earlier 22-card set. Select 1, 3 or 5 cards, explore the illustrated stories and read newly written MUJEEN interpretations. The /tarot/ URL is retained for continuity.'),
      link('จูสี่ฮู้อ่องเอี่ย เทพผู้ชี้ทาง', '/devotion/ju-si-hu-ong-ia/', "Thai article on the deity, Siam Si and teacher-to-student lessons, attributed to Ajarn Khaek's linked original posts and recordings."),
      link('เสี่ยงเซียมซี 60 ใบ', '/devotion/siam-si/', 'Thai interactive Siam Si with a shaking vessel, 60 readings and practical reflections. Two- and three-digit numbers are random entertainment and are generated independently of the slip number.'),
    ].join('\n'),
    'Oracle interpretations, greeting wishes and Siam Si readings are MUJEEN editorial compositions, not verbatim teachings, ritual texts or guaranteed predictions. Protected member readings and private histories are not included in this index. Ju Si and Siam Si currently have Thai pages only. The separate digital book accompanying the 52-card project is not published on this website.',
    '## Muntra Siam temple and Ajarn Khaek',
    [link('วิหารเซียนมันตระสยาม', '/journeys/muntra-siam/', 'Temple introduction, linked articles, worship context and visit enquiries.'), ...['muntra-siam-first-visit', 'ajarn-khaek-maoshan-lineage', 'muntra-siam-courtyard-stars', 'muntra-siam-offerings-guide', 'muntra-siam-star-walking-ritual'].map(article), link('ความรู้จาก อ.แขก', '/knowledge/ajarn-khaek/', 'Source-linked explanations and video excerpts.'), link('บันทึกพิธีกรรม', '/rituals/', 'A selection of past ceremonies; follow the team for current news and schedules.')].join('\n'),
    '## Deities and devotion',
    [link('รู้จักองค์เทพ', '/deities/', 'An introduction to the deities featured by MUJEEN.'), ...['sihuhata-ajarn-khaek', 'facai-ajarn-khaek', 'immortal-ajarn-khaek', 'guanyin', 'door-gods', 'meaning-before-faith'].map(article)].join('\n'),
    "## Places and people's stories",
    [link('สถานที่ขอพรในประเทศไทย', '/journeys/thailand/', 'Thai places of faith, their stories, customs and visit preparation.'), link('สถานที่ขอพรทั่วโลก', '/journeys/world/', 'International temples and sacred places, with source links in each article.'), link('เรื่องศรัทธาจากทั่วโลก', '/stories/', 'Stories about deities, worship, belief and asking for blessings, with original reporting linked where available.'), link('ข่าวและเรื่องเล่าจากมันตระสยาม', '/stories/muntra-siam/', 'Reporting, interviews and personal accounts with links to original sources.')].join('\n'),
    '## Calendars and reading',
    [link('ปฏิทินจีนและนักษัตรวันนี้', '/calendar/today/', 'Lunar-date information and separately explained cultural calendar interpretations.'), link('วันพระจีนรายเดือน', '/calendar/chinese/', 'Chinese worship days by month.'), link('วันพระไทยรายเดือน', '/calendar/thai/', 'Thai Buddhist observance days by month.'), link('เทศกาลจีน', '/calendar/festivals/', 'Festival dates and preparation context.'), link('ห้องสมุด MUJEEN', '/library/', "Book introductions and access information. The owner's existing reading platform is intended to handle access; its destination URL has not yet been supplied.")].join('\n'),
    '## Enquiries, collections and rights',
    [link('สอบถามการเยี่ยมวิหาร', '/private-consultation/?topic=visit', 'Ask the team about a visit; an enquiry is not a confirmed appointment.'), link('ติดต่อแบบส่วนตัว', '/private-consultation/', 'Private enquiries about interests, devotional pieces and services.'), link('คอลเลกชันและบริการ', '/collection-services/', 'Introduction and links to the MUJEEN collection brand.'), '- [MUJEEN devotional-art brand](https://www.mujeen.co.th/): The related collection website.', link('ลิขสิทธิ์และการใช้เนื้อหา', '/content-rights/', 'Ownership, attribution and reuse information.')].join('\n'),
    `## Complete Thai article index — ${articles.length} articles`,
    'Headlines and summaries below are generated from the same current editorial catalogue used by the website. Each article supplies its own sources and context. Translated article routes use the /en/ and /zh/ prefixes.',
  ];
  for (const category of new Set(articles.map(entry => entry.category))) {
    sections.push(`### ${category}`, articles.filter(entry => entry.category === category).map(entry => article(entry.id)).join('\n'));
  }
  sections.push('## Optional', [link('คำถามที่พบบ่อย', '/help/', 'Practical questions about using MUJEEN.'), '- [LINE @mujeen](https://line.me/R/ti/p/@mujeen): The contact channel linked throughout this website.'].join('\n'));
  const content = sections.join('\n\n') + '\n';
  for (const file of [path.join(root, 'llms.txt'), path.join(root, 'dist/llms.txt'), path.join(root, '../llms.txt')]) fs.writeFileSync(file, content);
  const publicDirectory = path.join(root, '../apps/frontend/public');
  if (fs.existsSync(publicDirectory)) fs.writeFileSync(path.join(publicDirectory, 'llms.txt'), content);
  console.log(`Prepared public llms.txt with ${articles.length} current article headlines and verified public routes.`);
  return content;
}
