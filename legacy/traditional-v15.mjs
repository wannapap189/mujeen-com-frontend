import fs from 'node:fs';
import path from 'node:path';
import * as OpenCC from 'opencc-js';
const convert=OpenCC.Converter({from:'cn',to:'tw'});
export function traditionalText(text){
 const urls=[];
 let out=text.replace(/https?:\/\/[^\s"'<>`]+/g,s=>{urls.push(s);return `__MUJEEN_PROTECTED_URL_${urls.length-1}__`});
 out=convert(out).replaceAll('zh-Hans','zh-Hant').replaceAll('zh-CN','zh-TW').replaceAll('简体中文','繁體中文').replaceAll('簡體中文','繁體中文').replaceAll('Serif+SC','Serif+TC').replaceAll('Sans+SC','Sans+TC').replaceAll('Sans SC','Sans TC').replaceAll('Serif SC','Serif TC');
 out=out.replace(/阿(?:赞|贊)凯|阿(?:赞|贊)凱/g,'Ajarn Khaek Muntra Siam').replace(/曼特拉(?:暹罗|暹羅)/g,'Muntra Siam');
 return out.replace(/__MUJEEN_PROTECTED_URL_(\d+)__/g,(_,n)=>urls[Number(n)]);
}
export function standardNames(text){
 return text.replace(/อาจารย์แขก\s*มันตระสยาม|อ\.แขก\s*มันตระสยาม/g,'อ.แขก มันตระสยาม').replace(/(?:อ\.แขก|อาจารย์แขก)(?!\s*มันตระสยาม)/g,'อ.แขก มันตระสยาม').replace(/Ajarn Khaek\s*\/\s*Muntra Siam/g,'Ajarn Khaek Muntra Siam').replace(/Ajarn Khaek(?! Muntra Siam)/g,'Ajarn Khaek Muntra Siam');
}
export function finalizeLanguages(){
 for(const name of fs.readdirSync('dist',{recursive:true})){
  if(!/\.(html|js|json|css)$/.test(name)||name.startsWith('assets'+path.sep)||name.startsWith('vendor'+path.sep))continue;
  const f=path.join('dist',name),isZh=name.startsWith('zh'+path.sep),isSharedJs=name.endsWith('.js')&&!name.startsWith('en'+path.sep)&&!isZh;
  let text=standardNames(fs.readFileSync(f,'utf8'));
  if(isZh||isSharedJs||name.endsWith('.css'))text=traditionalText(text);
  if(name.endsWith('.html'))text=text.replace(/(<script\b[^>]*type="application\/json"[^>]*>)([\s\S]*?)(<\/script>)/g,(_,a,body,c)=>a+traditionalText(body)+c);
  // All language selectors describe the same Traditional Chinese edition.
  text=text.replaceAll('zh-Hans','zh-Hant').replaceAll('简体中文','繁體中文').replaceAll('Simplified Chinese','Traditional Chinese');
  if(name.endsWith('.html')&&!name.startsWith('en'+path.sep)&&!isZh)text=text.replaceAll('Ajarn Khaek Muntra Siam','อ.แขก มันตระสยาม');
  fs.writeFileSync(f,text);
 }
 console.log('Languages: Thai / English / Traditional Chinese; consistent full teacher name.');
}
