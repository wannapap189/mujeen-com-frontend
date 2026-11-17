(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.MujeenAlmanac=api})(typeof globalThis==='object'?globalThis:this,function(){
 'use strict';
 // The second branch is 醜, never 醜. Keep identifiers out of prose conversion.
 const BRANCHES=Object.freeze(['\u5b50','\u4e11','\u5bc5','\u536f','\u8fb0','\u5df3','\u5348','\u672a','\u7533','\u9149','\u620c','\u4ea5']);
 const ANIMALS=Object.freeze(['鼠','牛','虎','兔','龍','蛇','馬','羊','猴','雞','狗','豬']);
 // 六合 and 三合: 欽定協紀辨方書, 卷一, 本原一. Branch relationships, not compatibility scores.
 const PAIRS=Object.freeze([1,0,11,10,9,8,7,6,5,4,3,2]);
 const GROUPS=Object.freeze([[8,0,4],[11,3,7],[2,6,10],[5,9,1]].map(Object.freeze));
 function index(value){const n=BRANCHES.indexOf(value);if(n<0)throw Error('Unknown earthly branch');return n}
 function relationship(day,birth){const a=index(day),b=index(birth);return a===b?'same':(a+6)%12===b?'clash':PAIRS[a]===b?'six':GROUPS.some(g=>g.includes(a)&&g.includes(b))?'three':'other'}
 function daily(key,Solar){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(key))throw Error('Invalid date');
  const [y,m,d]=key.split('-').map(Number),date=new Date(Date.UTC(y,m-1,d));
  if(y<1900||y>2100||date.getUTCFullYear()!==y||date.getUTCMonth()!==m-1||date.getUTCDate()!==d)throw Error('Invalid date');
  const lunar=Solar.fromYmdHms(y,m,d,12,0,0).getLunar(),branch=lunar.getDayZhi(),n=index(branch),group=GROUPS.find(g=>g.includes(n));
  return {date:key,branch,ganZhi:lunar.getDayInGanZhi(),animal:ANIMALS[n],six:ANIMALS[PAIRS[n]],three:group.filter(x=>x!==n).map(x=>ANIMALS[x]),trio:group.map(x=>ANIMALS[x]),clash:ANIMALS[(n+6)%12],yi:lunar.getDayYi(),ji:lunar.getDayJi()};
 }
 return {BRANCHES,ANIMALS,PAIRS,GROUPS,relationship,daily};
});
