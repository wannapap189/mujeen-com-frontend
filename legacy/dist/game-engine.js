(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.MujeenGame=factory()})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 function restore(questions,input){const result={};if(!input||typeof input!=='object'||Array.isArray(input))return result;for(const q of questions){if(Object.hasOwn(input,q.id)&&Number.isInteger(input[q.id])&&input[q.id]>=0&&input[q.id]<q.choices.length)result[q.id]=input[q.id]}return result}
 function answer(questions,answers,id,choice){const next=restore(questions,answers),q=questions.find(q=>q.id===id);if(!q||Object.hasOwn(next,id)||!Number.isInteger(choice)||choice<0||choice>=q.choices.length)return next;next[id]=choice;return next}
 function score(questions,answers){const valid=restore(questions,answers);return questions.reduce((total,q)=>total+(valid[q.id]===q.correct?10:0),0)}
 function nextIndex(questions,answers,current){const after=questions.findIndex((q,i)=>i>current&&!Object.hasOwn(answers,q.id));if(after>=0)return after;const any=questions.findIndex(q=>!Object.hasOwn(answers,q.id));return any>=0?any:(current+1)%questions.length}
 return Object.freeze({restore,answer,score,nextIndex});
});
