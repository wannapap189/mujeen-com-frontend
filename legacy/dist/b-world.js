(()=>{
 const look=document.documentElement.dataset.look;if(look==='classic')return;
 document.querySelectorAll('[data-b-src]').forEach(img=>img.src=look==='jade'?img.dataset.bSrc.replace('sanctuary-paper-v6.png','sanctuary-jade-b2.png'):img.dataset.bSrc);
 const world=document.querySelector('.b-world');
 if(world){
  const heading=document.querySelector('.world-copy h1'),deck=document.querySelector('.world-copy>p');
  const em=document.createElement('em');em.textContent=world.dataset.bTitleEnd;
  heading.replaceChildren(document.createTextNode(world.dataset.bTitle),document.createElement('br'),em);deck.textContent=world.dataset.bDeck;
  document.querySelector('.world-copy>.eyebrow').textContent='MUJEEN · A WORLD OF WONDER';
  const tabs=[...world.querySelectorAll('[data-b-scene]')],panels=[...world.querySelectorAll('.b-scene')];
  function choose(index,focus=false){tabs.forEach((tab,i)=>{tab.setAttribute('aria-selected',i===index);tab.tabIndex=i===index?0:-1});panels.forEach((panel,i)=>{panel.hidden=i!==index});world.querySelector('#b-scene-count').textContent=String(index+1).padStart(2,'0')+' / '+String(tabs.length).padStart(2,'0');const img=panels[index].querySelector('img');img.loading='eager';if(focus)tabs[index].focus()}
  tabs.forEach((tab,i)=>{tab.addEventListener('click',()=>choose(i));tab.addEventListener('keydown',event=>{if(event.altKey||event.ctrlKey||event.metaKey)return;let target;if(['ArrowRight','ArrowDown'].includes(event.key))target=(i+1)%tabs.length;if(['ArrowLeft','ArrowUp'].includes(event.key))target=(i+tabs.length-1)%tabs.length;if(event.key==='Home')target=0;if(event.key==='End')target=tabs.length-1;if(target!==undefined){event.preventDefault();choose(target,true)}})});
  choose(0);
 }
 const interestImages={health:'articles-v21/quiet-morning-corner.webp',finance:'categories-v33/finance.webp',career:'desk-v4.webp',love:'workshop-v4.webp'};
 document.querySelectorAll('.interest[data-interest] img').forEach(img=>{const file=interestImages[img.closest('[data-interest]').dataset.interest];if(file)img.src='/assets/'+file});
})();
