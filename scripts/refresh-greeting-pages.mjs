import fs from 'node:fs';
import path from 'node:path';
import * as OpenCC from 'opencc-js';
import {greetingDays,greetingDeities,greetingThemes,sharedWishes,greetingCaption,greetingShortcuts,greetingRotationNote} from '../legacy/greetings-content-v10.mjs';

// Refresh only this surface; retain the other reviewed editorial pages.
const root=path.resolve(import.meta.dirname,'..');
const data={days:greetingDays,deities:greetingDeities,themes:greetingThemes,sharedWishes};
const traditional=OpenCC.Converter({from:'cn',to:'tw'});
const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
for(const [i,locale] of ['th','en','zh'].entries()){
 const filename=path.join(root,'legacy/dist',i?locale:'','greetings/index.html');
 let html=fs.readFileSync(filename,'utf8');
 html=html.replace(/(<script type="application\/json" id="greeting-data">)[\s\S]*?(<\/script>)/,(_,start,end)=>start+JSON.stringify(data).replaceAll('<','\\u003c')+end);
 html=html.replace(/(<select name="deity"[^>]*>)[\s\S]*?(<\/select>)/,(_,start,end)=>start+greetingDeities.map((deity,index)=>`<option value="${index}">${esc(deity.name[i])}</option>`).join('')+end);
 html=html.replace(/<figcaption(?: id="greeting-caption"| class="greeting-caption")[^>]*>[\s\S]*?<\/figcaption>/,greetingCaption(i));
 html=html.replace(/(<img id="greeting-preview" src=")[^"]+/, '$1/assets/greetings-v18/guanyin.webp');
 html=html.replace(/<div class="greeting-featured"[\s\S]*?<\/div>/,'');
 html=html.replace('<div class="greeting-choose-v27">',greetingShortcuts(i)+'<div class="greeting-choose-v27">');
 html=html.replace(/(<details><summary>[^<]*<\/summary><p>)(?:มีภาพองค์เทพ|Ten deity artworks|\d+ deity artworks|10 幅神祇|\d+ 幅神祇)[\s\S]*?(<\/p><\/details>)/,(_,start,end)=>start+greetingRotationNote(i)+end);
 if(i===2)html=traditional(html);
 fs.writeFileSync(filename,html);
}
console.log(`Updated greetings in 3 languages with ${greetingDeities.length} deities and descriptions.`);
