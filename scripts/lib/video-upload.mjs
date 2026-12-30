import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';

const API='https://api.gumlet.com/v1/video/assets';
export function uploadTarget(value){
 const u=new URL(value);
 if(u.protocol!=='https:'||u.username||u.password||u.port||!(u.hostname.endsWith('.amazonaws.com')||u.hostname.endsWith('.gumlet.com')))throw new Error('Gumlet 업로드 주소의 호스트를 확인해 주세요.');
 return u.toString();
}
export function validateManifest(m){
 if(!m||typeof m!=='object'||Array.isArray(m))throw new Error('제작 정보 JSON 형식이 올바르지 않습니다.');
 for(const [key,max] of Object.entries({title:200,book_id:100,summary:2000,transcript:20000,captions_url:2048,thumbnail_url:2048}))if(m[key]!==undefined&&(typeof m[key]!=='string'||m[key].length>max))throw new Error(`${key} 길이 또는 형식을 확인해 주세요.`);
 if(!m.title?.trim())throw new Error('영상 제목을 입력해 주세요.');
 if(m.book_id&&!/^[a-z0-9-]+$/.test(m.book_id))throw new Error('전자책 ID가 올바르지 않습니다.');
 for(const key of ['captions_url','thumbnail_url'])if(m[key]){const u=new URL(m[key]);if(u.protocol!=='https:'||u.username||u.password)throw new Error(`${key}는 HTTPS 주소여야 합니다.`);}
 return Object.fromEntries(['title','book_id','summary','transcript','captions_url','thumbnail_url'].map(k=>[k,m[k]||'']));
}
export async function uploadVideo({file,manifest,apiKey,workspaceId,adminAuth,stateDir,fetchImpl=fetch,wait=ms=>new Promise(r=>setTimeout(r,ms)),maxPolls=120,onProgress=()=>{}}){
 const metadata=validateManifest(manifest);
 if(!apiKey||!workspaceId||!adminAuth)throw new Error('Gumlet API 키·워크스페이스 ID·관리자 인증 설정이 필요합니다.');
 if(!/^[A-Za-z0-9_-]{8,100}$/.test(workspaceId))throw new Error('Gumlet 워크스페이스 ID 형식이 올바르지 않습니다.');
 const stat=fs.statSync(file);
 if(!stat.isFile()||stat.size===0||stat.size>5*1024**3)throw new Error('0바이트 또는 5GB 초과 파일은 직접 업로드할 수 없습니다.');
 if(!/\.(mp4|mov|webm|m4v)$/i.test(file))throw new Error('MP4, MOV, WEBM, M4V 영상 파일을 지정해 주세요.');
 const hash=createHash('sha256');for await(const chunk of fs.createReadStream(file))hash.update(chunk);
 const key=createHash('sha256').update(workspaceId+':'+hash.digest('hex')).digest('hex');
 fs.mkdirSync(stateDir,{recursive:true});const stateFile=path.join(stateDir,key+'.json'),lockFile=stateFile+'.lock';
 let lock;try{lock=fs.openSync(lockFile,'wx',0o600);}catch{throw new Error('같은 영상의 업로드가 진행 중이거나 중단 기록이 있습니다. 진행 기록의 lock 파일을 확인해 주세요.');}
 try{
  let state=fs.existsSync(stateFile)?JSON.parse(fs.readFileSync(stateFile,'utf8')):{};
  const save=()=>{const tmp=stateFile+'.tmp';fs.writeFileSync(tmp,JSON.stringify(state),{mode:0o600});fs.renameSync(tmp,stateFile);};
  const request=async(url,options,label)=>{
   let r;try{r=await fetchImpl(url,{...options,redirect:'error',signal:AbortSignal.timeout(60000)});}catch{throw new Error(`${label}: 네트워크 요청 실패. 진행 기록을 유지했습니다.`);}
   if(!r.ok)throw new Error(`${label}: HTTP ${r.status}. 진행 기록을 유지했습니다.`);
   return r;
  };
  const gumletHeaders={Authorization:`Bearer ${apiKey}`,'Content-Type':'application/json'};
  if(!state.asset_id){
   if(state.phase==='creating')throw new Error('이전 생성 요청의 결과가 불확실합니다. Gumlet에서 생성 여부를 확인한 뒤 진행 기록을 복구해야 합니다. 자동으로 재생성하지 않았습니다.');
   state={phase:'creating'};save();onProgress('Gumlet 영상 생성');
   const result=await (await request(API+'/upload',{method:'POST',headers:gumletHeaders,body:JSON.stringify({workspace_id:workspaceId,format:'ABR'})},'Gumlet 영상 생성')).json();
   if(!/^[A-Za-z0-9_-]{8,100}$/.test(result.asset_id||''))throw new Error('Gumlet 응답에 올바른 영상 ID가 없습니다.');
   state={phase:'created',asset_id:result.asset_id,upload_url:uploadTarget(result.upload_url)};save();
  }
  if(!/^[A-Za-z0-9_-]{8,100}$/.test(state.asset_id))throw new Error('진행 기록의 영상 ID가 올바르지 않습니다.');
  const details=async()=>await (await request(API+'/'+state.asset_id,{headers:gumletHeaders},'영상 변환 상태 확인')).json();
  let asset=await details();
  if(asset.status==='upload-pending'){
   if(!state.upload_url)throw new Error('업로드 URL이 없습니다. Gumlet의 영상 상태를 확인해 주세요.');
   onProgress('영상 파일 업로드');const stream=fs.createReadStream(file);let r;
   try{r=await fetchImpl(uploadTarget(state.upload_url),{method:'PUT',headers:{'Content-Type':'application/octet-stream','Content-Length':String(stat.size)},body:stream,duplex:'half',redirect:'error',signal:AbortSignal.timeout(30*60*1000)});}catch{throw new Error('영상 업로드가 중단되었습니다. 같은 명령으로 재시도할 수 있습니다.');}finally{stream.destroy();}
   if(!r.ok)throw new Error(`영상 업로드 HTTP ${r.status}. 기존 영상 ID의 업로드 URL을 확인해 주세요.`);
   state.phase='uploaded';save();asset=await details();
  }
  for(let attempt=0;asset.status!=='ready';attempt++){
   if(['errored','deleted'].includes(asset.status))throw new Error(`Gumlet 영상 상태: ${asset.status}. 대시보드에서 원인을 확인해 주세요.`);
   if(attempt>=maxPolls)throw new Error('영상 변환이 아직 진행 중입니다. 같은 명령을 다시 실행하면 기존 영상으로 이어집니다.');
   onProgress('Gumlet 영상 변환 대기');await wait(5000);asset=await details();
  }
  delete state.upload_url;state.phase='ready';save();
  onProgress('관리자 영상 목록에 초안 등록');
  const origin='https://books.vipup.site';
  const registered=await (await request(origin+'/admin/api/videos',{method:'POST',headers:{Authorization:adminAuth,Origin:origin,'Content-Type':'application/json','Idempotency-Key':key},body:JSON.stringify({...metadata,asset_id:state.asset_id,status:'draft'})},'관리자 등록')).json();
  if(typeof registered.id!=='string')throw new Error('관리자 등록 결과를 확인해 주세요.');
  state.phase='registered';state.record_id=registered.id;save();
  return {asset_id:state.asset_id,record_id:registered.id,admin_url:origin+'/admin/videos',reused:!!registered.reused};
 }finally{fs.closeSync(lock);fs.unlinkSync(lockFile);}
}
