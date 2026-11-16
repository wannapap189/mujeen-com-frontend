import {spawnSync} from 'node:child_process';
import {createRequire} from 'node:module';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..');
for(const app of ['backend','frontend']){const cwd=path.join(root,'apps',app),require=createRequire(path.join(cwd,'package.json'));const r=spawnSync(process.execPath,[require.resolve('typescript/bin/tsc'),'--noEmit'],{cwd,stdio:'inherit'});if(r.status!==0)process.exit(r.status||1);}
