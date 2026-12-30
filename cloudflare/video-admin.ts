interface Statement {
 bind(...values: unknown[]): Statement;
 all(): Promise<{results: unknown[]}>;
 run(): Promise<{meta: {changes: number}}>;
}
export interface ContentDB {prepare(sql: string): Statement}
const json = (data: unknown, status=200) => Response.json(data, {status, headers:{'Cache-Control':'private, no-store','X-Robots-Tag':'noindex, nofollow'}});
const statuses=['draft','review','ready','archived'];
export function validateVideo(input: Record<string, unknown>) {
 const field=(name: string,max: number) => {
  const value=input[name] ?? '';
  if(typeof value!=='string'||value.length>max) throw new Error(`${name}: 길이 또는 형식을 확인해 주세요.`);
  return value.trim();
 };
 const title=field('title',200), asset_id=field('asset_id',100), book_id=field('book_id',100);
 if(!title||!/^[a-zA-Z0-9_-]{8,100}$/.test(asset_id)) throw new Error('제목과 올바른 Gumlet 영상 ID를 입력해 주세요.');
 if(book_id&&!/^[a-z0-9-]+$/.test(book_id)) throw new Error('전자책 ID가 올바르지 않습니다.');
 const status=field('status',20);
 if(!statuses.includes(status)) throw new Error('검수 상태가 올바르지 않습니다.');
 const safeUrl=(name:string)=>{const value=field(name,2048);if(!value)return '';let url;try{url=new URL(value);}catch{throw new Error(`${name}: HTTPS 주소를 입력해 주세요.`);}if(url.protocol!=='https:'||url.username||url.password)throw new Error(`${name}: HTTPS 주소를 입력해 주세요.`);return url.toString();};
 return {title,asset_id,book_id,summary:field('summary',2000),transcript:field('transcript',20000),captions_url:safeUrl('captions_url'),thumbnail_url:safeUrl('thumbnail_url'),status};
}
// Called only after the Worker administrator authentication boundary.
export async function videoAdmin(request: Request, db?: ContentDB) {
 if(!db)return json({error:'영상 저장소가 연결되지 않았습니다.'},503);
 if(request.method==='GET') {
  const rows=await db.prepare('SELECT * FROM videos ORDER BY updated_at DESC LIMIT 500').all();
  return json({videos:rows.results});
 }
 if(request.method!=='POST'&&request.method!=='PUT')return json({error:'지원하지 않는 요청입니다.'},405);
 if(request.headers.get('Origin')!==new URL(request.url).origin)return json({error:'허용하지 않는 요청 출처입니다.'},403);
 if(!request.headers.get('Content-Type')?.toLowerCase().startsWith('application/json'))return json({error:'JSON 형식이 필요합니다.'},415);
 const reader=request.body?.getReader();if(!reader)return json({error:'내용이 없습니다.'},400);
 const chunks:Uint8Array[]=[];let size=0;
 while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>100000){await reader.cancel();return json({error:'입력 내용이 너무 큽니다.'},413);}chunks.push(value);}
 const bytes=new Uint8Array(size);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.length;}
 let input:Record<string,unknown>,value:ReturnType<typeof validateVideo>;
 try{input=JSON.parse(new TextDecoder().decode(bytes));if(!input||typeof input!=='object'||Array.isArray(input))throw new Error('입력 형식이 올바르지 않습니다.');value=validateVideo(input);}catch(e){return json({error:e instanceof Error?e.message:'입력 형식이 올바르지 않습니다.'},400);}
 const now=new Date().toISOString();
 if(request.method==='POST') {
  const ingestionKey=request.headers.get('Idempotency-Key');
  if(ingestionKey&&!/^[a-f0-9]{64}$/.test(ingestionKey))return json({error:'자동 등록 키가 올바르지 않습니다.'},400);
  const id=crypto.randomUUID();
  const result=await db.prepare('INSERT INTO videos (id,title,asset_id,book_id,summary,transcript,captions_url,thumbnail_url,status,created_at,updated_at,ingestion_key) VALUES (?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(ingestion_key) DO NOTHING').bind(id,value.title,value.asset_id,value.book_id,value.summary,value.transcript,value.captions_url,value.thumbnail_url,value.status,now,now,ingestionKey).run();
  if(result.meta.changes===0&&ingestionKey){
   const existing=await db.prepare('SELECT id,asset_id FROM videos WHERE ingestion_key=?').bind(ingestionKey).all();
   const row=existing.results[0] as {id:string;asset_id:string}|undefined;
   if(!row||row.asset_id!==value.asset_id)return json({error:'이 파일은 다른 영상 ID로 이미 등록되어 있습니다. 관리자 목록을 확인해 주세요.'},409);
   return json({id:row.id,reused:true});
  }
  return json({id},201);
 }
 if(typeof input.id!=='string'||!/^[a-f0-9-]{36}$/.test(input.id)||!Number.isSafeInteger(input.version))return json({error:'수정 대상이 올바르지 않습니다.'},400);
 const result=await db.prepare('UPDATE videos SET title=?,asset_id=?,book_id=?,summary=?,transcript=?,captions_url=?,thumbnail_url=?,status=?,updated_at=?,version=version+1 WHERE id=? AND version=?').bind(value.title,value.asset_id,value.book_id,value.summary,value.transcript,value.captions_url,value.thumbnail_url,value.status,now,input.id,input.version).run();
 if(result.meta.changes!==1)return json({error:'다른 창에서 수정됐습니다. 목록을 새로 불러온 뒤 다시 편집해 주세요.'},409);
 return json({id:input.id});
}
