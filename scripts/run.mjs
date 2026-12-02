import {spawn} from 'node:child_process';
import {createRequire} from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..');
if(process.env.MUJEEN_SKIP_ENV_FILE!=='1'&&fs.existsSync(path.join(root,'.env')))process.loadEnvFile(path.join(root,'.env'));
const mode=process.argv[2]||'dev';
if(!['dev','start'].includes(mode))throw Error('Use dev or start.');
const frontPort=process.env.FRONTEND_PORT||'3000',backPort=process.env.BACKEND_PORT||'3101';
const shared={...process.env,APP_ORIGIN:process.env.APP_ORIGIN||'http://127.0.0.1:'+frontPort,BACKEND_URL:process.env.BACKEND_URL||'http://127.0.0.1:'+backPort};
const children=[];
for(const [app,port]of [['backend',backPort],['frontend',frontPort]]){
 const cwd=path.join(root,'apps',app),require=createRequire(path.join(cwd,'package.json'));
 const child=spawn(process.execPath,[require.resolve('next/dist/bin/next'),mode,'--port',port,'--hostname','127.0.0.1'],{cwd,env:shared,stdio:'inherit',windowsHide:true});
 children.push(child);
 child.on('exit',code=>{if(code&&!stopping){stop();process.exitCode=code;}});
}
let stopping=false;
function stop(){if(stopping)return;stopping=true;for(const child of children)child.kill('SIGTERM');}
process.on('SIGINT',stop);process.on('SIGTERM',stop);
console.log('Frontend: '+shared.APP_ORIGIN+' | Backend: '+shared.BACKEND_URL);
