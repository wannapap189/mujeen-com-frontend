import {spawnSync} from 'node:child_process';
import path from 'node:path';
const cwd=path.resolve(import.meta.dirname,'../legacy');
for(const file of ['audit.mjs','verify-v6.cjs']){
 const r=spawnSync(process.execPath,[file],{cwd,stdio:'inherit'});
 if(r.status!==0)process.exit(r.status||1);
}
