await (async function refreshOraclePages(){
 const fs=await import('node:fs');const path=await import('node:path');
 const root=path.resolve(import.meta.dirname,'..');
 // The digital book is a separate local deliverable; this script only refreshes the cards.
 const jsFile=path.join(root,'legacy/dist/tarot-v18.js');
 let js=fs.readFileSync(jsFile,'utf8');
 js=js.replace('meaning.append(step,details);copy.append(meaning);','meaning.append(step,details);if(i===0&&c.reflection){const reflection=el("p",c.reflection,"oracle-reflection");meaning.append(el("strong","ลองถามตัวเอง"),reflection)}copy.append(meaning);');
 fs.writeFileSync(jsFile,js);
 const {tarotPage}=await import('../legacy/tarot-page-v18.mjs');
 for(const [i,lang]of ['','en/','zh/'].entries()){
  const file=path.join(root,'legacy/dist',lang,'tarot/index.html'),html=fs.readFileSync(file,'utf8');
  fs.writeFileSync(file,html.replace(/<main id="main">[\s\S]*?<\/main>/,()=>'<main id="main">'+tarotPage(i,u=>(lang?'/'+lang.slice(0,-1):'')+u)+'</main>'));
 }
 // Keep the existing share metadata/canonical tags intact; only replace the source-summary paragraph.
 const cards=JSON.parse(fs.readFileSync(path.join(root,'legacy/oracle52-content.json'),'utf8'));
 for(const [i,lang]of ['','en/','zh/'].entries())for(const c of cards){
  const file=path.join(root,'legacy/dist',lang,'tarot/oracle',String(c.number).padStart(2,'0'),'index.html');
  const html=fs.readFileSync(file,'utf8');
  const esc=v=>v.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
  fs.writeFileSync(file,html.replace(/(<h1>[\s\S]*?<\/h1><p>[\s\S]*?<\/p><p>)[\s\S]*?(<\/p><a class="button")/,(_,a,b)=>a+esc(c.symbols[i])+b));
 }
 console.log('Updated the existing tarot page, reflective questions and card descriptions.');
})();

