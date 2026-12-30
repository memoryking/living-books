import fs from 'node:fs';import path from 'node:path';import {parse} from 'dotenv';
import {uploadVideo} from './lib/video-upload.mjs';
const args=process.argv.slice(2);
if(args.length!==2){console.error('사용법: npm run video:upload -- 영상.mp4 제작정보.json');process.exitCode=1;}
else {
 try {
  const local=name=>fs.existsSync(name)?parse(fs.readFileSync(name)):{};
  const config={...local('.env.gumlet.local'),...local('.env.cloudflare-admin.local'),...process.env};
  const manifest=JSON.parse(fs.readFileSync(args[1],'utf8'));
  if(manifest.transcript_file){manifest.transcript=fs.readFileSync(path.resolve(path.dirname(args[1]),manifest.transcript_file),'utf8');}
  let last='';const result=await uploadVideo({file:path.resolve(args[0]),manifest,apiKey:config.GUMLET_API_KEY,workspaceId:config.GUMLET_WORKSPACE_ID,adminAuth:config.EBOOK_ADMIN_AUTH,stateDir:path.resolve('artifacts/video-uploads'),onProgress:message=>{if(message!==last){console.log(message);last=message;}}});
  console.log(JSON.stringify(result));
 } catch(e){console.error(e instanceof Error?e.message:'영상 저장에 실패했습니다.');process.exitCode=1;}
}
