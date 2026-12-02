import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

test('the public llms index matches current article headlines and all public copies', () => {
  const index = fs.readFileSync(new URL('../llms.txt', import.meta.url), 'utf8');
  const {articles} = JSON.parse(fs.readFileSync(new URL('../legacy/dist/data.json', import.meta.url), 'utf8'));
  for (const relative of ['legacy/llms.txt', 'legacy/dist/llms.txt', 'apps/frontend/public/llms.txt']) {
    assert.equal(fs.readFileSync(new URL('../' + relative, import.meta.url), 'utf8'), index, relative);
  }
  for (const article of articles) {
    const title = article.title.replaceAll('[', '\\[').replaceAll(']', '\\]');
    assert.ok(index.includes(`[${title}](https://www.mujeen.com/articles/${article.id}/)`), article.id);
  }
  assert.match(index, /52 ใบ/);
  assert.match(index, /11 deities/);
  for (const route of ['/greetings/?deity=guanyin', '/greetings/?deity=ju-si', '/devotion/siam-si/', '/devotion/ju-si-hu-ong-ia/']) assert.ok(index.includes('https://www.mujeen.com' + route), route);
  assert.doesNotMatch(index, /https?:\/\/(?:127\.0\.0\.1|localhost)|[CD]:[\\/]|\/output\/|\/api\/v1\/tarot\/reading/);
});
