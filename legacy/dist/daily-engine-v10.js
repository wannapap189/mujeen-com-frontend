(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.MujeenDaily=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const mod=(n,m)=>((n%m)+m)%m;
 function dayKey(date=new Date()){const p=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Bangkok',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(date);const v=t=>p.find(x=>x.type===t).value;return `${v('year')}-${v('month')}-${v('day')}`}
 function dayNumber(key){if(!/^\d{4}-\d{2}-\d{2}$/.test(key))throw Error('date');const n=Date.parse(key+'T00:00:00Z');if(!Number.isFinite(n)||new Date(n).toISOString().slice(0,10)!==key)throw Error('date');return Math.floor(n/86400000)}
 function articleCycle(articles){const groups=[...new Set(articles.map(a=>a.category))].sort().map(c=>articles.filter(a=>a.category===c).sort((a,b)=>a.id.localeCompare(b.id))),out=[];for(let row=0;groups.some(g=>row<g.length);row++)for(const g of groups)if(g[row])out.push(g[row]);return out}
 function dailyArticles(articles,key,offset=0,seen=[]){const pool=articleCycle(articles),count=Math.min(3,pool.length);if(!count)return [];const start=mod(dayNumber(key)*3+offset*3,pool.length),avoid=new Set(seen.slice(-Math.max(0,pool.length-count))),out=[];for(let n=0;n<pool.length&&out.length<count;n++){const a=pool[(start+n)%pool.length];if(!avoid.has(a.id))out.push(a)}return out}
 function createCardDeck(deityCount=10,blessingCount=6,themeCount=3){
 if(![deityCount,blessingCount,themeCount].every(n=>Number.isInteger(n)&&n>0))throw Error('deck dimensions');
 const combinations=deityCount*blessingCount*themeCount;
 function card(index){const n=mod(Math.floor(index),combinations);return {index:n,deity:n%deityCount,blessing:Math.floor(n/deityCount)%blessingCount,theme:Math.floor(n/(deityCount*blessingCount))}}
 function dailyCard(key,seed){if(!Number.isInteger(seed)||seed<0||seed>=combinations)throw Error('seed');return card(dayNumber(key)+seed)}
 function restoreHistory(value){return Array.isArray(value)?value.filter(x=>x&&Number.isInteger(x.index)&&x.index>=0&&x.index<combinations&&typeof x.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x.date)).slice(-combinations):[]}
 function nextCard(current,history){const recent=new Set(restoreHistory(history).slice(1-combinations).map(x=>x.index));for(let n=1;n<=combinations;n++){const c=card(current+n);if(!recent.has(c.index))return c}return card(current+1)}
 function markExport(history,index,key){dayNumber(key);return [...restoreHistory(history).filter(x=>x.index!==index),{index:card(index).index,date:key}].slice(-combinations)}
 function chooseCard(current,seen=[],random=Math.random()){
  if(!Number.isFinite(random)||random<0||random>=1)throw Error('random');
  const recent=new Set(seen.filter(n=>Number.isInteger(n)&&n>=0&&n<combinations).slice(1-combinations));
  let pool=Array.from({length:combinations},(_,n)=>n).filter(n=>n!==current&&!recent.has(n));
  if(!pool.length)pool=Array.from({length:combinations},(_,n)=>n).filter(n=>n!==current);
  return card(pool[Math.floor(random*pool.length)]);
 }
 return {card,dailyCard,restoreHistory,nextCard,chooseCard,markExport,combinations};
 }
 return {dayKey,dayNumber,articleCycle,dailyArticles,createCardDeck,...createCardDeck()};
});
