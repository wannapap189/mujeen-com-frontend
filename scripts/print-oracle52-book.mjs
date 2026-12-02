await (async function printOracleBook(){
 const {spawnSync}=await import('node:child_process');const fs=await import('node:fs');const path=await import('node:path');const{pathToFileURL}=await import('node:url');
 const root=path.resolve(import.meta.dirname,'..');
 const chrome='C:/Program Files/Google/Chrome/Application/chrome.exe';
 const pdf=path.join(root,'output/pdf/mujeen-sihuhata-52-stories.pdf');
 const profile=path.join(root,'tmp/pdfs/chrome-oracle52');
 fs.mkdirSync(profile,{recursive:true});
 const r=spawnSync(chrome,['--headless','--disable-gpu','--disable-background-networking','--no-first-run','--no-pdf-header-footer','--run-all-compositor-stages-before-draw','--virtual-time-budget=15000','--user-data-dir='+profile,'--print-to-pdf='+pdf,pathToFileURL(path.join(root,'output/pdf/sihuhata-52-stories/index.html')).href],{windowsHide:true,encoding:'utf8',timeout:120000});
 if(r.status!==0)throw Error(r.error?.message||r.stderr);
 if(!fs.existsSync(pdf))throw Error('PDF not created');
 // The PDF remains a separate local file, outside the website public directory.
 console.log(JSON.stringify({pdf,bytes:fs.statSync(pdf).size}));
})();

