import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
import {uploadVideo,uploadTarget,validateManifest} from './lib/video-upload.mjs';
test('upload host and manifest reject unsafe inputs',()=>{
 for(const u of ['http://x.amazonaws.com/a','https://evil.test/a','https://x.amazonaws.com.evil.test/a','https://user:pass@x.amazonaws.com/a'])assert.throws(()=>uploadTarget(u));
 assert.throws(()=>validateManifest({title:'test',captions_url:'javascript:alert(1)'}));
 assert.throws(()=>validateManifest({title:'test',transcript:'x'.repeat(20001)}));
});
function fixture(t){const dir=fs.mkdtempSync(path.join(os.tmpdir(),'ebook-video-upload-'));const file=path.join(dir,'sample.mp4');fs.writeFileSync(file,'mock video bytes - never uploaded to a real provider');t.after(()=>{for(const name of fs.readdirSync(dir))fs.unlinkSync(path.join(dir,name));fs.rmdirSync(dir);});return {file,stateDir:dir,manifest:{title:'Test title'},apiKey:'test-api-secret',workspaceId:'workspace1234',adminAuth:'Basic fake'};}
function provider({failRegistration=false,ambiguousCreate=false,terminal=false}={}){
 const counts={create:0,upload:0,register:0};let status='upload-pending';let failed=false;
 return {counts,fetchImpl:async(url,options)=>{
  if(url.endsWith('/assets/upload')){counts.create++;if(ambiguousCreate)throw Error('test-api-secret must not be logged');return Response.json({asset_id:'asset1234567890',upload_url:'https://uploads.s3.amazonaws.com/test?signature=secret'});}
  if(url.startsWith('https://uploads.')){counts.upload++;assert.equal(options.headers.Authorization,undefined);for await(const chunk of options.body)assert.ok(chunk.length);status=terminal?'errored':'ready';return new Response('');}
  if(url.includes('/assets/asset'))return Response.json({status});
  if(url==='https://books.vipup.site/admin/api/videos'){counts.register++;assert.equal(JSON.parse(options.body).status,'draft');assert.match(options.headers['Idempotency-Key'],/^[a-f0-9]{64}$/);if(failRegistration&&!failed){failed=true;return new Response('',{status:503});}return Response.json({id:'record1',reused:counts.register>1});}
  throw Error('Unexpected URL');
 }};
}
test('upload then register; rerun reuses existing Gumlet asset',async t=>{const opts=fixture(t),p=provider();await uploadVideo({...opts,...p});const second=await uploadVideo({...opts,...p});assert.deepEqual(p.counts,{create:1,upload:1,register:2});assert.equal(second.reused,true);const state=fs.readFileSync(path.join(opts.stateDir,fs.readdirSync(opts.stateDir).find(n=>n.endsWith('.json'))),'utf8');assert.ok(!state.includes('signature'));assert.ok(!state.includes(opts.apiKey));});
test('registration failure resumes without reupload',async t=>{const opts=fixture(t),p=provider({failRegistration:true});await assert.rejects(uploadVideo({...opts,...p}),/HTTP 503/);await uploadVideo({...opts,...p});assert.deepEqual(p.counts,{create:1,upload:1,register:2});});
test('ambiguous creation never silently creates a duplicate',async t=>{const opts=fixture(t),p=provider({ambiguousCreate:true});await assert.rejects(uploadVideo({...opts,...p}),e=>!e.message.includes(opts.apiKey));await assert.rejects(uploadVideo({...opts,...p}),/결과가 불확실/);assert.equal(p.counts.create,1);});
test('failed Gumlet processing is not registered',async t=>{const opts=fixture(t),p=provider({terminal:true});await assert.rejects(uploadVideo({...opts,...p}),/errored/);assert.equal(p.counts.register,0);});
