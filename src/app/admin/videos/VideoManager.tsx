'use client';
import {useEffect,useState,type FormEvent} from 'react';
import Link from 'next/link';
type Video={id?:string;version?:number;title:string;asset_id:string;book_id:string;summary:string;transcript:string;captions_url:string;thumbnail_url:string;status:string};
const empty:Video={title:'',asset_id:'',book_id:'',summary:'',transcript:'',captions_url:'',thumbnail_url:'',status:'draft'};
const labels:Record<string,string>={draft:'초안',review:'검수 중',ready:'검수 완료',archived:'보관'};
export default function VideoManager({books}:{books:{id:string;title:string}[]}) {
 const [videos,setVideos]=useState<Video[]>([]),[form,setForm]=useState<Video>({...empty}),[message,setMessage]=useState(''),[busy,setBusy]=useState(false),[loading,setLoading]=useState(true),[query,setQuery]=useState('');
 async function refresh(){const r=await fetch('/admin/api/videos',{cache:'no-store'});if(!r.ok)throw new Error('영상 목록을 불러오지 못했습니다. 관리자 로그인을 확인해 주세요.');const data=await r.json();setVideos(data.videos);}
 useEffect(()=>{refresh().catch(e=>setMessage(e.message)).finally(()=>setLoading(false));},[]);
 const set=(key:keyof Video,value:string)=>setForm(previous=>({...previous,[key]:value}));
 async function save(event:FormEvent){event.preventDefault();setBusy(true);setMessage('');try{const r=await fetch('/admin/api/videos',{method:form.id?'PUT':'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(form)});const result=await r.json();if(!r.ok)throw new Error(result.error||'저장하지 못했습니다.');setForm({...empty});setMessage('저장했습니다.');await refresh();}catch(e){setMessage(e instanceof Error?e.message:'저장하지 못했습니다.');}finally{setBusy(false);}}
 const field='mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900';
 return <main className="mx-auto w-full max-w-6xl px-5 py-10 text-slate-900">
  <Link href="/admin" className="text-sm text-blue-700">← 콘텐츠 관리</Link>
  <h1 className="mt-5 text-3xl font-bold">Gumlet 동영상 관리</h1>
  <p className="mt-3 text-slate-600">Gumlet에 업로드한 영상의 ID를 등록하고 전자책과 연결합니다. 저장한 정보는 서버에 보관됩니다.</p>
  <p className="mt-2 text-sm text-slate-600">제작 폴더의 video:upload 명령으로 API 업로드를 완료하면 이 목록에 초안이 자동 등록됩니다.</p>
  <p className="mt-2 text-sm text-slate-600">검수 완료는 공개 발행을 뜻하지 않습니다. 유료 재생 보호와 포인트 열람 연동은 별도로 설정합니다.</p>
  <div className="mt-8 grid gap-8 lg:grid-cols-2">
   <section><h2 className="text-xl font-semibold">등록 영상 {videos.length}개</h2>
    <input aria-label="영상 검색" value={query} onChange={e=>setQuery(e.target.value)} className={field} placeholder="제목 검색"/>
    <button type="button" disabled={busy} className="my-3 text-sm text-blue-700" onClick={()=>{setForm({...empty});setMessage('');}}>＋ 새 영상 등록</button>
    {loading?<p>목록을 불러오고 있습니다.</p>:videos.length===0?<p className="rounded-xl border p-6 text-slate-500">아직 등록한 영상이 없습니다.</p>:null}
    <div className="space-y-3">{videos.filter(v=>v.title.toLowerCase().includes(query.toLowerCase())).map(v=><button key={v.id} type="button" disabled={busy} onClick={()=>{setForm({...v});setMessage('');}} className="w-full rounded-xl border p-4 text-left hover:border-blue-500"><span className="block font-semibold">{v.title}</span><span className="mt-1 block text-sm text-slate-500">{labels[v.status]} · {books.find(b=>b.id===v.book_id)?.title||'연결 전자책 없음'}</span></button>)}</div>
   </section>
   <section className="rounded-xl border bg-slate-50 p-5"><h2 className="mb-5 text-xl font-semibold">{form.id?'영상 수정':'새 영상'}</h2>
    <form onSubmit={save} className="space-y-4"><fieldset disabled={busy} className="space-y-4">
     <label className="block text-sm">제목<input required maxLength={200} className={field} value={form.title} onChange={e=>set('title',e.target.value)}/></label>
     <label className="block text-sm">Gumlet 영상 ID<input required pattern="[A-Za-z0-9_-]{8,100}" className={field} value={form.asset_id} onChange={e=>set('asset_id',e.target.value)} placeholder="Gumlet 영상 ID만 입력"/><span className="mt-1 block text-xs text-slate-500">play.gumlet.io/embed/ 뒤의 ID입니다.</span></label>
     <label className="block text-sm">연결 전자책<select className={field} value={form.book_id} onChange={e=>set('book_id',e.target.value)}><option value="">연결 안 함</option>{books.map(b=><option key={b.id} value={b.id}>{b.title}</option>)}</select></label>
     <label className="block text-sm">검수 상태<select className={field} value={form.status} onChange={e=>set('status',e.target.value)}>{Object.entries(labels).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label>
     <label className="block text-sm">요약<textarea rows={3} maxLength={2000} className={field} value={form.summary} onChange={e=>set('summary',e.target.value)}/></label>
     <label className="block text-sm">대본<textarea rows={8} maxLength={20000} className={field} value={form.transcript} onChange={e=>set('transcript',e.target.value)}/></label>
     <label className="block text-sm">자막 파일 주소 (선택)<input type="url" className={field} value={form.captions_url} onChange={e=>set('captions_url',e.target.value)} placeholder="https://"/></label>
     <label className="block text-sm">썸네일 주소 (선택)<input type="url" className={field} value={form.thumbnail_url} onChange={e=>set('thumbnail_url',e.target.value)} placeholder="https://"/></label>
     <p className="text-xs text-slate-500">자막·썸네일 주소는 관리용 기록입니다. Gumlet 플레이어의 자막과 썸네일 설정은 Gumlet에서 변경해 주세요.</p>
     <button type="submit" className="rounded-lg bg-slate-900 px-6 py-3 font-semibold text-white">{busy?'저장 중…':'저장'}</button>
    </fieldset></form>
    <p role="status" aria-live="polite" className="mt-4 text-sm">{message}</p>
    {/^[A-Za-z0-9_-]{8,100}$/.test(form.asset_id)&&<div className="mt-6"><h3 className="mb-3 font-semibold">Gumlet 미리보기</h3><iframe title="Gumlet 영상 미리보기" src={`https://play.gumlet.io/embed/${form.asset_id}`} className="aspect-video w-full rounded-lg border-0" sandbox="allow-scripts allow-same-origin allow-presentation" allow="fullscreen; encrypted-media; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/><p className="mt-2 text-xs text-slate-500">Gumlet의 임베딩 허용 도메인에 books.vipup.site가 있어야 재생됩니다.</p></div>}
   </section>
  </div>
 </main>;
}
