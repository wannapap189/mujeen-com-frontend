(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.MujeenGreeting=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const family='"Noto Sans Thai", "Noto Sans TC", "Microsoft JhengHei", "Tahoma", "Arial", sans-serif';
 const displayFamily='"Noto Serif Thai", "Noto Serif TC", "Georgia", "Microsoft JhengHei", "Tahoma", serif';
 function rounded(ctx,x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.closePath()}
 function fit(ctx,text,size,maxWidth,weight=600,face=family){while(size>20){ctx.font=`${weight} ${size}px ${face}`;if(ctx.measureText(text).width<=maxWidth)break;size--}return size}
 function lines(ctx,text,maxWidth,locale){const raw=locale==='en'?text.split(/(\s+)/):typeof Intl.Segmenter==='function'?[...new Intl.Segmenter(locale,{granularity:'word'}).segment(text)].map(s=>s.segment):[...text],tokens=[];for(const token of raw){if(/^[,.;:!?，。；：！？、]+$/.test(token)&&tokens.length)tokens[tokens.length-1]+=token;else tokens.push(token)}const out=[];let line='';for(const token of tokens){if(ctx.measureText(line+token).width>maxWidth&&line){out.push(line.trim());line=token.trimStart()}else line+=token}if(line)out.push(line.trim());return out}
 function contain(ctx,image,x,y,w,h){const width=image.naturalWidth||image.width,height=image.naturalHeight||image.height,scale=Math.min(w/width,h/height);ctx.drawImage(image,x+(w-width*scale)/2,y+(h-height*scale)/2,width*scale,height*scale)}
 function render(ctx,{theme,deity,image,logo,greeting,wish,locale,brandLabel}){
  const w=1080,h=1350;ctx.clearRect(0,0,w,h);ctx.fillStyle=theme.background;ctx.fillRect(0,0,w,h);ctx.save();rounded(ctx,12,12,1056,1326,36);ctx.clip();
  if(deity.poster)ctx.drawImage(image,0,0,w,h);else contain(ctx,image,0,205,1080,780);
  const heading=ctx.createLinearGradient(0,0,0,245);heading.addColorStop(0,theme.background);heading.addColorStop(.55,theme.background);heading.addColorStop(1,theme.background+'00');ctx.fillStyle=heading;ctx.fillRect(0,0,w,245);
  const footer=ctx.createLinearGradient(0,1000,0,1150);footer.addColorStop(0,'#fff7e400');footer.addColorStop(.5,'#fff7e4df');footer.addColorStop(1,'#fff7e4');ctx.fillStyle=footer;ctx.fillRect(0,1000,w,350);
  ctx.textAlign='center';ctx.textBaseline='middle';const headingFace=locale==='th'?'"Chonburi", '+displayFamily:displayFamily;fit(ctx,greeting,78,936,locale==='th'?400:600,headingFace);ctx.save();ctx.shadowColor='#2e092d70';ctx.shadowOffsetY=4;ctx.shadowBlur=0;ctx.fillStyle=theme.text;ctx.fillText(greeting,540,95);ctx.restore();
  ctx.fillStyle=theme.id==='ivory'?'#8d294c':'#ffdfa0';fit(ctx,deity.name,30,900,500);ctx.fillText(deity.name,540,161);
  const wishFace=locale==='th'?'"Charmonman", '+displayFamily:displayFamily,wishWeight=locale==='th'?700:600;
  let size=62,wrapped;do{ctx.font=`${wishWeight} ${size}px ${wishFace}`;wrapped=lines(ctx,wish,892,locale);if(wrapped.length<=3&&(wrapped.length-1)*size*1.42+size*1.35<=195)break;size--}while(size>30);
  if(wrapped.length>1){const balanced=lines(ctx,wish,Math.min(878,Math.max(480,ctx.measureText(wish).width/wrapped.length*1.08)),locale);if(balanced.length<=wrapped.length)wrapped=balanced}
  if(locale==='th'&&wrapped.length>1){const phrases=wish.trim().split(/\s+/),candidates=[];for(let n=1;n<phrases.length;n++){const parts=[phrases.slice(0,n).join(' '),phrases.slice(n).join(' ')],widths=parts.map(p=>ctx.measureText(p).width);if(Math.max(...widths)<=878)candidates.push({parts,gap:Math.abs(widths[0]-widths[1])})}if(candidates.length)wrapped=candidates.sort((a,b)=>a.gap-b.gap)[0].parts}
  const lineHeight=size*1.42,top=1170-(wrapped.length-1)*lineHeight/2;
  // Quiet gold ornament above the large wish; keep the artwork and lettering in separate areas.
  ctx.strokeStyle='#ba8736';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(290,1050);ctx.lineTo(475,1050);ctx.moveTo(605,1050);ctx.lineTo(790,1050);ctx.stroke();
  ctx.save();ctx.fillStyle='#8c2345';rounded(ctx,520,1030,40,40,4);ctx.fill();ctx.strokeStyle='#e3bc70';ctx.lineWidth=1;rounded(ctx,524,1034,32,32,2);ctx.stroke();ctx.font='600 26px "Noto Serif TC", "Microsoft JhengHei", serif';ctx.fillStyle='#ffe4a6';ctx.fillText('福',540,1050);ctx.restore();
  ctx.save();ctx.shadowColor='#d9b77870';ctx.shadowBlur=0;ctx.shadowOffsetY=2;ctx.fillStyle='#59152f';ctx.strokeStyle='#c3924270';ctx.lineWidth=.8;wrapped.forEach((line,n)=>{ctx.strokeText(line,540,top+n*lineHeight);ctx.fillText(line,540,top+n*lineHeight)});ctx.restore();
  if(logo)contain(ctx,logo,428,1273,224,42);else{ctx.font=`500 26px ${family}`;ctx.fillText('MUJEEN',540,1296)}
  ctx.font=`400 17px ${family}`;ctx.fillStyle='#75475a';ctx.fillText(brandLabel||'mujeen.com',540,1322);ctx.restore();
  ctx.strokeStyle=theme.gold;ctx.lineWidth=3;rounded(ctx,16,16,1048,1318,32);ctx.stroke();
  return {lines:wrapped,fontSize:size,top,lineHeight,width:w,height:h};
 }
 return {render,lines,contain,fit};
});
