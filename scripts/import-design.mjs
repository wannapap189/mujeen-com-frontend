import fs from 'node:fs';
import path from 'node:path';
// Copies an already reviewed design build; never imports hosting identity or owner-only notes.
const root=path.resolve(import.meta.dirname,'..'),source=path.resolve(process.argv[2]||'../mujeen-com-design'),target=path.join(root,'legacy');
if(source===target||!fs.existsSync(path.join(source,'localize.mjs'))||!fs.existsSync(path.join(source,'dist/index.html')))throw Error('Provide the MUJEEN design checkout with a completed build.');
fs.mkdirSync(target,{recursive:true});
for(const name of fs.readdirSync(source)){if(!/\.(mjs|cjs|json)$/.test(name)||/^(owner-|package|pnpm|tarot-export)/.test(name))continue;const file=path.join(source,name);if(fs.statSync(file).isFile())fs.copyFileSync(file,path.join(target,name));}
// Only the public site index is imported; workspace LLMS.txt is a separate private handoff.
fs.copyFileSync(path.join(source,'llms.txt'),path.join(target,'llms.txt'));
fs.copyFileSync(path.join(source,'llms.txt'),path.join(root,'llms.txt'));
// Audited calendar source tables are build inputs, separate from the public bundle.
fs.cpSync(path.join(source,'calendar-data-v30'),path.join(target,'calendar-data-v30'),{recursive:true});
const walk=(dir)=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):[path.join(dir,e.name)]);
const files=walk(path.join(source,'dist')),copied=new Set();
for(const file of files){const rel=path.relative(path.join(source,'dist'),file);if(/(?:cards-v18|greetings-v18|article-unique-v19)[\\/].*\.png$/.test(rel))continue;const out=path.join(target,'dist',rel);fs.mkdirSync(path.dirname(out),{recursive:true});fs.copyFileSync(file,out);copied.add(rel);}
// Prune only obsolete generated HTML, after checking the exact path remains inside this import.
for(const file of walk(path.join(target,'dist')).filter(f=>f.endsWith('.html'))){const rel=path.relative(path.join(target,'dist'),file);if(!copied.has(rel)&&!rel.startsWith('..')&&!path.isAbsolute(rel))fs.unlinkSync(file);}
console.log(`Imported ${copied.size} public design files. Hosting credentials and owner documents were excluded.`);
