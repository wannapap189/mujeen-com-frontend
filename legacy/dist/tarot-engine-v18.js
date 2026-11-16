(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.MujeenTarot=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const validIds=ids=>Array.isArray(ids)&&[1,3].includes(ids.length)&&new Set(ids).size===ids.length&&ids.every(id=>Number.isInteger(id)&&id>=0&&id<22);
 function shuffle(randomInt){const ids=Array.from({length:22},(_,i)=>i);for(let n=21;n>0;n--){const j=randomInt(n+1);if(!Number.isInteger(j)||j<0||j>n)throw Error('random');[ids[n],ids[j]]=[ids[j],ids[n]]}return ids}
 function restore(value){return Array.isArray(value)?value.filter(v=>v&&validIds(v.ids)&&typeof v.at==='string'&&Number.isFinite(Date.parse(v.at))).slice(0,30):[]}
 function shared(search){const s=new URLSearchParams(search).get('cards');if(!s||!/^\d{1,2}(?:,\d{1,2}){0,2}$/.test(s))return null;const ids=s.split(',').map(Number);return validIds(ids)?ids:null}
 function daily(value,key){return value&&value.date===key&&validIds(value.ids)&&value.ids.length===1?value:null}
 return {validIds,shuffle,restore,shared,daily};
});
