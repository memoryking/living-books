import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
// Only public build settings. API credentials are configured as Worker secrets.
const env = {...process.env, NEXT_PUBLIC_SITE_ORIGIN: process.env.NEXT_PUBLIC_SITE_ORIGIN || 'https://books.vipup.site', NEXT_PUBLIC_EBOOK_ONLY:'true'};
if (process.platform === 'win32' && Number(process.versions.node.split('.')[0]) < 24) {
  throw Error('Windows Cloudflare builds require Node 24. Run: npx --package=node@24 node scripts/cloudflare-build.mjs');
}
const hidden=[];
let status=1;
try {
  for (const name of fs.readdirSync('.').filter(n=>/^\.env($|\.)/.test(n))) {
    const source=path.resolve(name), target=path.resolve('artifacts', 'cloudflare-env-backup',name);
    if(fs.existsSync(target)) throw Error('Previous environment backup exists; restore before building.');
    fs.mkdirSync(path.dirname(target),{recursive:true});
    fs.renameSync(source,target);hidden.push({source,target});
  }
  const result=spawnSync(process.execPath,['node_modules/@opennextjs/cloudflare/dist/cli/index.js','build'],{stdio:'inherit',env});
  if(result.error) console.error(result.error.message);
  if(result.signal) console.error('Build terminated:',result.signal);
  status=result.status??1;
  if(status) console.error('Build process status:',status);
} finally {
  for(const {source,target} of hidden) fs.renameSync(target,source);
}
process.exit(status);
