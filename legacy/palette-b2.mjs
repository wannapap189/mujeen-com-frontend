import fs from 'node:fs';

// B-2 shares B's layout. Recolour only its private stylesheet; never edit A or B.
const exact={
 '59152f':'123b3d','681a35':'123b3d','a51f45':'bd3d21','992743':'bd3d21',
 'f5b6ce':'dcebcf','f4bfd1':'dcebcf','f6b9d1':'f8be47','ffc65a':'f8be47',
 '2548bc':'2452c8','334fc4':'2452c8','fff7eb':'fff8e8','fff9ef':'fff8e8',
 '351b2a':'173b3c','32232b':'173b3c','725866':'526661','71616a':'526661',
 'f25e45':'df681f','ef5b42':'c54421','f7cfdf':'fff1ca','f4d4df':'dcebdc',
 'ed7fa6':'f8be47','f3bdd2':'f8be47','f5b6ce':'dcebcf','f5c5d9':'e9ecd3',
 'f9dcea':'e8eedf','f2cade':'dcebdc','7a2343':'235354','7d153b':'1a5750',
 'a52148':'bd3d21','fff2f7':'fff4da','fff3f4':'eff5e8','ffe2ec':'e2edda',
 'eee1f4':'dfeafb','fbe4ec':'fff0c2','f1d6d8':'fbe0b4',
 'f6b9d1':'f8be47','59152f':'123b3d'
};
function recolour(hex){
 const raw=hex.slice(1).toLowerCase();if(raw.length!==6&&raw.length!==8)return hex;
 const rgb=raw.slice(0,6),alpha=raw.slice(6);if(exact[rgb])return '#'+exact[rgb]+alpha;
 const [r,g,b]=rgb.match(/../g).map(x=>parseInt(x,16)/255),max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min,l=(max+min)/2;
 const hue=d===0?0:((max===r?(g-b)/d+(g<b?6:0):max===g?(b-r)/d+2:(r-g)/d+4)*60);
 // Rose, magenta, mauve and wine tints become jade, ivory or ochre.
 if(d>.018&&hue>=275&&hue<=360){
  const to=l>.92?'fff8e8':l>.83?'e8efdc':l>.7?'c4d4ba':l>.57?'96b3a0':l>.42?'667f6f':l>.27?'315f57':'123b3d';
  return '#'+to+alpha;
 }
 return hex;
}
const base=fs.readFileSync('dist/brand-v6.css','utf8');
const layout=fs.readFileSync('dist/brand-b7.css','utf8').replace(/^@import[^;]+;\s*/, '');
const css=(base+'\n'+layout).replace(/#[0-9a-fA-F]{6}(?:[0-9a-fA-F]{2})?\b/g,recolour);
fs.writeFileSync('dist/brand-b2.css','/* B-2: Midnight Jade / Cobalt / Vermilion / Gold. B stays pink. */\n'+css.replaceAll('sanctuary-paper-v6.png','sanctuary-jade-b2.png')+`
.brand-world-intro{background:#123b3d;color:#fff8e8}.brand-world-intro h1{color:#fff8e8}.brand-world-intro h1 em{color:#f8be47}.brand-world-intro p{color:#dcebdc}.brand-world-intro .eyebrow{color:#f8be47}.brand-world-intro .text-link{color:#fff4d4;border-color:#b5c7ad}.brand-world-intro .brand-figures:before{background:#df681f;box-shadow:10px 10px 0 #2452c8}.brand-world-intro .button{background:#f8be47;border-color:#f8be47;color:#123b3d}
.prototype.design-selector{background:#f8be47;color:#123b3d}.design-selector nav a:not([aria-current=true]){color:#123b3d}.design-selector nav a[aria-current=true]{background:#123b3d;color:#fff8e8;border-color:#123b3d}
.b-shortcuts>a:first-child{background:#dceafb;border-color:#b8cde2}.b-shortcuts>a:nth-child(3){background:#dcebcf;border-color:#c3d5ae}.world-copy h1 em{color:#f8be47}.journal{background:#f8d984;border-color:#ddae52}.journal .article-card{background:#fff8e8;border-color:#d1b77a;box-shadow:6px 7px 0 #c69a3d50}.curiosity{border-color:#b79448}
.ritual-intro{background:#dcebcf}.deity-visual{background:#dceafb;border-color:#b4c9d8}.brand-pillars>a:first-child{background:#dceafb}.brand-pillars>a:nth-child(2){background:#f8d984}.b-shortcuts>a small{color:#4a655e}.b-scene-tabs button[aria-selected=true]{box-shadow:4px 4px 0 #082a2b}
`);
console.log('Built B-2 palette without changing B or A.');
