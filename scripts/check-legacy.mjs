import {spawnSync} from 'node:child_process';
import path from 'node:path';
const cwd=path.resolve(import.meta.dirname,'../legacy');
// Use the maintained checks for the current design and editorial catalogue.
// The v6 runner predates the expanded question bank and current navigation.
for(const args of [['audit.mjs'],['--test','verify-v8.cjs','verify-seo-v8.cjs']]){
 const r=spawnSync(process.execPath,args,{cwd,stdio:'inherit'});
 if(r.status!==0)process.exit(r.status||1);
}
