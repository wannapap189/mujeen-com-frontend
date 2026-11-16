/* B pink is the selected public design. Old variant URLs remain usable. */
(()=>{
 const look='paper';
 document.documentElement.dataset.look=look;
 document.getElementById('paper-design').media=look!=='classic'?'all':'not all';
 const jade=document.getElementById('jade-design');if(jade)jade.media=look==='jade'?'all':'not all';
})();
