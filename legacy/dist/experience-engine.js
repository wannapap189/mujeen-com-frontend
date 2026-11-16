/* Pure data rules shared by browser interactions and regression tests. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.MujeenExperience=api})(typeof window!=='undefined'?window:globalThis,function(){
 'use strict';
 function validDate(value){if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;const d=new Date(value+'T00:00:00Z');return Number.isFinite(+d)&&d.toISOString().slice(0,10)===value&&+value.slice(0,4)>=1900&&+value.slice(0,4)<=2200}
 function normalize(row){
  const date=String(row.date||'').trim(),first=String(row.first||'').trim(),last2=String(row.last2||'').trim();
  if(!validDate(date)||!/^\d{6}$/.test(first)||!/^\d{2}$/.test(last2))throw Error('invalid_row');
  const numbers=k=>{const s=String(row[k]||'').trim();if(!s)return [];const a=s.split(/[;| ]+/);if(a.length>2||a.some(n=>!/^\d{3}$/.test(n)))throw Error('invalid_row');return a};
  return {date,first,last2,front3:numbers('front3'),back3:numbers('back3')};
 }
 function parseCsv(text){
  if(typeof text!=='string'||text.length>1000000)throw Error('file_large');
  text=text.replace(/^\uFEFF/,'');let rows=[],row=[],cell='',quoted=false;
  for(let i=0;i<text.length;i++){const c=text[i];if(c==='"'){if(quoted&&text[i+1]==='"'){cell+='"';i++}else if(quoted||cell==='')quoted=!quoted;else throw Error('invalid_csv')}
   else if(c===','&&!quoted){row.push(cell);cell=''}else if((c==='\n'||c==='\r')&&!quoted){if(c==='\r'&&text[i+1]==='\n')i++;row.push(cell);if(row.some(x=>x.trim()))rows.push(row);row=[];cell=''}else cell+=c;}
  if(quoted)throw Error('invalid_csv');row.push(cell);if(row.some(x=>x.trim()))rows.push(row);
  if(rows.length<2||rows.length>5001)throw Error('row_count');
  const headers=rows.shift().map(x=>x.trim().toLowerCase());
  if(headers.length!==5||headers.join(',')!=='date,first,last2,front3,back3')throw Error('headers');
  const seen=new Set();return rows.map(r=>{if(r.length!==5)throw Error('invalid_csv');const item=normalize(Object.fromEntries(headers.map((h,i)=>[h,r[i]])));if(seen.has(item.date))throw Error('duplicate_date');seen.add(item.date);return item}).sort((a,b)=>b.date.localeCompare(a.date));
 }
 function frequency(rows,field){if(!['first','last2','front3','back3'].includes(field))throw Error('field');const count=new Map();for(const r of rows){const values=Array.isArray(r[field])?r[field]:[r[field]];for(const n of values)count.set(n,(count.get(n)||0)+1)}return [...count].map(([number,count])=>({number,count})).sort((a,b)=>b.count-a.count||a.number.localeCompare(b.number))}
 function evaluate(forecast,rows){const row=rows.find(r=>r.date===forecast.date);if(!row)return null;const values=Array.isArray(row[forecast.field])?row[forecast.field]:[row[forecast.field]];return values.includes(forecast.number)}
 function drawCards(count,randomInt){if(!Number.isInteger(count)||count<1||count>3)throw Error('count');const pool=Array.from({length:22},(_,i)=>i),out=[];for(let i=0;i<count;i++){let index=randomInt(pool.length);if(!Number.isInteger(index)||index<0||index>=pool.length)throw Error('random');out.push(pool.splice(index,1)[0])}return out}
 function safePieceUrl(value){try{const u=new URL(value);if(u.protocol!=='https:'||u.username||u.password||u.port||!['mujeen.com','www.mujeen.com','mujeen.co.th','www.mujeen.co.th'].includes(u.hostname))return null;return u.href}catch{return null}}
 function transactionUrl(chain,hash){const hosts={ethereum:'https://etherscan.io/tx/',polygon:'https://polygonscan.com/tx/',base:'https://basescan.org/tx/'};return hosts[chain]&&/^0x[0-9a-fA-F]{64}$/.test(hash)?hosts[chain]+hash:null}
 return {validDate,normalize,parseCsv,frequency,evaluate,drawCards,safePieceUrl,transactionUrl};
});
