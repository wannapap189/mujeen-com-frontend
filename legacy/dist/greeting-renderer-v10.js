(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.MujeenGreeting=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const family='"Noto Sans Thai", "Noto Sans TC", "Microsoft JhengHei", "Tahoma", "Arial", sans-serif';
 function rounded(ctx,x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.closePath()}
 function fit(ctx,text,size,maxWidth,weight=600){while(size>20){ctx.font=`${weight} ${size}px ${family}`;if(ctx.measureText(text).width<=maxWidth)break;size--}return size}
 function lines(ctx,text,maxWidth,locale){const tokens=typeof Intl.Segmenter==='function'?[...new Intl.Segmenter(locale,{granularity:'word'}).segment(text)].map(s=>s.segment):[...text];const out=[];let line='';for(const token of tokens){if(ctx.measureText(line+token).width>maxWidth&&line){out.push(line.trim());line=token.trimStart()}else line+=token}if(line)out.push(line.trim());return out}
 function contain(ctx,image,x,y,w,h){const width=image.naturalWidth||image.width,height=image.naturalHeight||image.height,scale=Math.min(w/width,h/height);ctx.drawImage(image,x+(w-width*scale)/2,y+(h-height*scale)/2,width*scale,height*scale)}
 function render(ctx,{theme,deity,image,logo,greeting,wish,locale,brandLabel}){
  const w=1080,h=1350;ctx.clearRect(0,0,w,h);ctx.fillStyle=theme.background;ctx.fillRect(0,0,w,h);ctx.save();rounded(ctx,12,12,1056,1326,36);ctx.clip();
  if(deity.poster)ctx.drawImage(image,0,0,w,h);else contain(ctx,image,0,205,1080,780);
  const heading=ctx.createLinearGradient(0,0,0,245);heading.addColorStop(0,theme.background);heading.addColorStop(.55,theme.background);heading.addColorStop(1,theme.background+'00');ctx.fillStyle=heading;ctx.fillRect(0,0,w,245);
  const footer=ctx.createLinearGradient(0,1090,0,1220);footer.addColorStop(0,'#fff7e400');footer.addColorStop(.62,'#fff7e4ee');footer.addColorStop(1,'#fff7e4');ctx.fillStyle=footer;ctx.fillRect(0,1090,w,260);
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=theme.text;fit(ctx,greeting,78,936,700);ctx.fillText(greeting,540,95);
  ctx.fillStyle=theme.id==='ivory'?'#8d294c':'#ffdfa0';fit(ctx,deity.name,30,900,500);ctx.fillText(deity.name,540,161);
  let size=38,wrapped;do{ctx.font=`500 ${size}px ${family}`;wrapped=lines(ctx,wish,878,locale);if(wrapped.length<=3)break;size--}while(size>25);
  if(wrapped.length>1){const balanced=lines(ctx,wish,Math.min(878,Math.max(480,ctx.measureText(wish).width/wrapped.length*1.08)),locale);if(balanced.length<=3)wrapped=balanced}
  if(locale==='th'&&wrapped.length>1){const phrases=wish.trim().split(/\s+/),candidates=[];for(let n=1;n<phrases.length;n++){const parts=[phrases.slice(0,n).join(' '),phrases.slice(n).join(' ')],widths=parts.map(p=>ctx.measureText(p).width);if(Math.max(...widths)<=878)candidates.push({parts,gap:Math.abs(widths[0]-widths[1])})}if(candidates.length)wrapped=candidates.sort((a,b)=>a.gap-b.gap)[0].parts}
  ctx.fillStyle='#59152f';const lineHeight=size*1.48,top=1190-(wrapped.length-1)*lineHeight/2;wrapped.forEach((line,n)=>ctx.fillText(line,540,top+n*lineHeight));
  if(logo)contain(ctx,logo,428,1273,224,42);else{ctx.font=`500 26px ${family}`;ctx.fillText('MUJEEN',540,1296)}
  ctx.font=`400 17px ${family}`;ctx.fillStyle='#75475a';ctx.fillText(brandLabel||'mujeen.com',540,1322);ctx.restore();
  ctx.strokeStyle=theme.gold;ctx.lineWidth=3;rounded(ctx,16,16,1048,1318,32);ctx.stroke();
  return {lines:wrapped,fontSize:size,width:w,height:h};
 }
 return {render,lines,contain,fit};
});
