(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.MujeenQuest=api})(typeof globalThis!=='undefined'?globalThis:this,function(){'use strict';
 function daily(questions,key){const date=Date.parse(key+'T00:00:00Z');if(!Number.isFinite(date)||new Date(date).toISOString().slice(0,10)!==key)throw Error('date');const groups=Math.ceil(questions.length/3),index=((Math.floor(date/86400000)%groups)+groups)%groups;return questions.slice(index*3,index*3+3)}
 function currentIndex(questions,answers){const n=questions.findIndex(q=>!Object.hasOwn(answers,q.id));return n<0?0:n}
 return {daily,currentIndex};
});
