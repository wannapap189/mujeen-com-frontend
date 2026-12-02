import fs from 'node:fs';
import path from 'node:path';
// Loopback-only review of the actual app, not a static membership mock.
const root=path.resolve(import.meta.dirname,'..');
Object.assign(process.env,{
 FRONTEND_PORT:'8138',BACKEND_PORT:'8139',APP_ORIGIN:'http://127.0.0.1:8138',
 BACKEND_URL:'http://127.0.0.1:8139',SITE_URL:'http://127.0.0.1:8138',SITE_INDEXABLE:'false',
 COOKIE_SECURE:'false',REGISTRATION_ENABLED:'true',NEXT_TELEMETRY_DISABLED:'1',
 DATABASE_PATH:path.join(root,'.data','local-review-v46.sqlite'),MAIL_DELIVERY:'local',
 MAIL_OUTBOX_PATH:path.join(root,'.data','local-mail-v46')
});
// Prevent a private .env from changing the local-only review endpoints or using remote OAuth.
for(const key of ['LINE_CHANNEL_ID','LINE_CHANNEL_SECRET'])delete process.env[key];
fs.mkdirSync(path.join(root,'.data'),{recursive:true});
process.env.MUJEEN_SKIP_ENV_FILE='1';
process.argv[2]='dev';
await import('./run.mjs');
