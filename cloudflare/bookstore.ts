import defaults from '../src/lib/bookstore-defaults.json';
import type {ContentDB} from './video-admin';
const json=(data:unknown,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow'}});
export function validateStore(raw:unknown) {
 if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('잘못된 설정입니다.');
 const v=raw as Record<string,unknown>;
 const str=(x:unknown,max:number)=>{if(typeof x!=='string'||x.length>max)throw Error('문자열 길이와 형식을 확인하세요.');return x.trim();};
 if(!Number.isSafeInteger(v.version)||(v.version as number)<0)throw Error('버전이 올바르지 않습니다.');
 if(!Array.isArray(v.books)||v.books.length!==defaults.books.length)throw Error('도서 목록이 올바르지 않습니다.');
 const ids=new Set<string>();
 const books=v.books.map((b)=>{
  if(!b||typeof b!=='object'||!defaults.books.some(x=>x.id===b.id)||ids.has(b.id))throw Error('도서 ID가 올바르지 않습니다.');ids.add(b.id);
  const cover=str(b.cover,2048);
  if(!/^\/promo\/art\/[a-z0-9-]+\.png$/.test(cover)){const u=new URL(cover);if(u.protocol!=='https:'||u.username||u.password)throw Error('표지는 HTTPS 주소여야 합니다.');}
  if(typeof b.visible!=='boolean'||typeof b.featured!=='boolean'||!Number.isSafeInteger(b.order)||b.order<0||b.order>9999)throw Error('노출 설정이 올바르지 않습니다.');
  const title=str(b.title,180),category=str(b.category,40);if(!title||!category)throw Error('제목과 분류를 입력하세요.');
  return {id:b.id as string,title,category,subtitle:str(b.subtitle,300),description:str(b.description,5000),cover,visible:b.visible,featured:b.featured,order:b.order};
 });
 const name=str(v.name,80),headline=str(v.headline,200);if(!name||!headline)throw Error('서점 이름과 제목을 입력하세요.');
 return {version:v.version as number,name,headline,description:str(v.description,1000),books};
}
export async function bookstore(request:Request,db:ContentDB|undefined,admin:boolean){
 if(!db)return json({error:'저장소에 연결할 수 없습니다.'},503);
 if(request.method==='GET'){
  const result=await db.prepare('SELECT payload,version FROM bookstore_settings WHERE id=1').all();
  const row=result.results[0] as {payload:string;version:number}|undefined;
  const value=row?{...JSON.parse(row.payload),version:row.version}:defaults;
  return json(admin?value:{...value,books:value.books.filter((b:{visible:boolean})=>b.visible)});
 }
 if(!admin||request.method!=='PUT')return json({error:'허용되지 않은 요청입니다.'},405);
 if(request.headers.get('Origin')!==new URL(request.url).origin)return json({error:'요청 출처를 확인하세요.'},403);
 if(!request.headers.get('Content-Type')?.startsWith('application/json'))return json({error:'JSON 형식이 필요합니다.'},415);
 const reader=request.body?.getReader();if(!reader)return json({error:'설정이 없습니다.'},400);
 const chunks:Uint8Array[]=[];let size=0;
 while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>250000){await reader.cancel();return json({error:'설정이 너무 큽니다.'},413);}chunks.push(value);}
 const bytes=new Uint8Array(size);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.length;}
 let value;try{value=validateStore(JSON.parse(new TextDecoder().decode(bytes)));}catch(e){return json({error:e instanceof Error?e.message:'설정을 확인하세요.'},400);}
 const result=value.version===0?await db.prepare('INSERT INTO bookstore_settings (id,payload,version) VALUES (1,?,1) ON CONFLICT(id) DO NOTHING').bind(JSON.stringify(value)).run():await db.prepare('UPDATE bookstore_settings SET payload=?,version=version+1 WHERE id=1 AND version=?').bind(JSON.stringify(value),value.version).run();
 if(result.meta.changes!==1)return json({error:'다른 창에서 저장했습니다. 새로고침 후 다시 수정하세요.'},409);
 return json({...value,version:value.version+1});
}
