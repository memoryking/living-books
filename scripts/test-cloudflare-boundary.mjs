import fs from 'node:fs';
import assert from 'node:assert/strict';
import ts from 'typescript';
let source=fs.readFileSync('cloudflare/worker.ts','utf8');
source=source.replace(/import \{bookstore\}[^\n]+/, 'const bookstore=()=>new Response("BOOKSTORE");');
source=source.replace(/import nextWorker[^\n]+/, 'const nextWorker={fetch:()=>new Response("NEXT_OK")};').replace(/import \{videoAdmin[^\n]+/, 'const videoAdmin=()=>new Response("VIDEO_ADMIN");').replace(/export \{[^\n]+/g,'');
const js=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
const worker=(await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'))).default;
for(const path of ['/admin','/admin/bookstore','/admin/api/bookstore','/admin/read/business-model','/admin/read/hanja','/admin/api/videos','/admin/export','/admin/promo/hanja','/%61dmin/export','/api/books','/api/books/']){
 const r=await worker.fetch(new Request('https://test.example'+path),{},{});assert.equal(r.status,401,path);
}
for(const path of ['/premium/hanja-memory','/premium/hanja-memory/read','/embed/hanja-memory'])assert.equal((await worker.fetch(new Request('https://test.example'+path),{},{})).status,410);
assert.equal((await worker.fetch(new Request('https://test.example/api/checkin',{method:'DELETE'}),{},{})).status,503);
assert.equal(await (await worker.fetch(new Request('https://test.example/embed/hanja'),{},{})).text(),'NEXT_OK');
assert.equal(await (await worker.fetch(new Request('https://test.example/admin/export',{headers:{Authorization:'Basic test'}}),{EBOOK_ADMIN_AUTH:'Basic test'},{})).text(),'NEXT_OK');
for(const path of ['/','/?_rsc=example','/sitemap.xml']) assert.equal((await worker.fetch(new Request('https://test.example'+path),{},{})).status,404);
assert.match(await (await worker.fetch(new Request('https://test.example/robots.txt'),{},{})).text(),/Disallow: \//);
const listing=await worker.fetch(new Request('https://test.example/api/books',{headers:{Authorization:'Basic test'}}),{EBOOK_ADMIN_AUTH:'Basic test'},{});
assert.equal(listing.status,200);
assert.equal(listing.headers.get('Cache-Control'),'private, no-store');
assert.equal((await worker.fetch(new Request('https://test.example/embed/hanja'),{},{})).headers.get('X-Robots-Tag'),'noindex, nofollow');
console.log('Cloudflare boundary checks passed: admin auth, retired app, check-in, ebook access.');
await import('./test-video-admin.mjs');
