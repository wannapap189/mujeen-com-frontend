import fs from 'node:fs';
import path from 'node:path';

export function addLlmsIndex() {
  const content = fs.readFileSync('llms.txt', 'utf8');
  if (!content.startsWith('# MUJEEN')) throw Error('Missing public MUJEEN llms.txt title');
  for (const match of content.matchAll(/\]\((https:\/\/www\.mujeen\.com[^)]*)\)/g)) {
    const route = new URL(match[1]).pathname;
    const file = path.join('dist', route, 'index.html');
    if (!fs.existsSync(file)) throw Error(`Unknown public llms.txt route: ${route}`);
  }
  fs.copyFileSync('llms.txt', 'dist/llms.txt');
  console.log('Prepared public llms.txt with verified editorial links.');
}
