import {spawnSync} from 'node:child_process';
import {createRequire} from 'node:module';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..');
function run(args,cwd=root){const r=spawnSync(process.execPath,args,{cwd,stdio:'inherit',env:{...process.env,NEXT_TELEMETRY_DISABLED:'1'}});if(r.status!==0)process.exit(r.status||1);}
run(['scripts/prepare-content.mjs']);
for(const app of ['backend','frontend']){const cwd=path.join(root,'apps',app);const require=createRequire(path.join(cwd,'package.json'));run([require.resolve('next/dist/bin/next'),'build'],cwd);}
