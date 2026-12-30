import Link from 'next/link';
import { PREMIUM_BOOKS } from '@/lib/generate-widget';

export const metadata = {title:'콘텐츠 관리 — 비법연구소', robots:'noindex, nofollow'};

export default function AdminHome() {
  return <main className="mx-auto w-full max-w-6xl px-6 py-12">
    <p className="text-sm text-slate-500">비법연구소 · 관리자</p>
    <h1 className="mt-3 text-3xl font-bold">콘텐츠 관리</h1>
    <p className="mt-3 text-slate-600">전자책을 확인하고 아임웹에 제공할 본문과 상세페이지를 준비합니다.</p>
    <nav className="my-8 flex flex-wrap gap-3">
      <Link className="rounded-lg bg-emerald-900 px-5 py-3 text-white" href="/admin/bookstore">무료 전자책 서점 관리</Link>
      <Link className="rounded-lg bg-slate-900 px-5 py-3 text-white" href="/admin/export">본문·상세페이지 내보내기</Link>
      <Link className="rounded-lg border px-5 py-3" href="/admin/videos">Gumlet 동영상 관리</Link>
      <a className="rounded-lg border px-5 py-3" href="/guide.html" target="_blank" rel="noreferrer">사용 가이드</a>
    </nav>
    <section className="mb-8 rounded-xl border bg-slate-50 p-6 text-slate-800">
      <h2 className="font-semibold">채널 운영</h2>
      <p className="mt-2">아임웹에서 무료·유료 이용을 구분합니다. vitacoach의 포인트 열람은 연동 준비 중입니다.</p>
      <p className="mt-2 text-sm">현재 개별 본문 주소는 기존 임베딩을 위해 유지됩니다. 구매 권한을 검사하는 기능은 아직 연결되지 않았습니다.</p>
    </section>
    <h2 className="mb-4 text-xl font-semibold">전자책 {PREMIUM_BOOKS.length}종</h2>
    <p className="mb-4 text-sm text-slate-600">‘본문 확인’을 누르면 관리자 열람 화면에서 전자책이 열립니다. 임베딩 주소를 새 탭에 직접 입력하면 접근 제한 안내가 표시됩니다.</p>
    <div className="grid gap-4 md:grid-cols-2">
      {PREMIUM_BOOKS.map(book => {
        const id=book.id==='hanja-memory'?'hanja':book.id;
        return <article key={id} className="rounded-xl border p-5">
          <h3 className="text-lg font-semibold">{book.emoji} {book.title}</h3>
          <p className="mt-2 text-sm text-slate-500">{book.subtitle}</p>
          <div className="mt-4 flex gap-5 text-sm font-medium">
            <a href={`/admin/read/${id}`} target="_blank" rel="noreferrer" className="text-blue-700">본문 확인 ↗</a>
            <a href={`https://vipup.site/${id}`} target="_blank" rel="noreferrer" className="text-blue-700">아임웹 페이지 ↗</a>
          </div>
        </article>;
      })}
    </div>
    <section className="mt-10 rounded-xl border p-6">
      <h2 className="text-xl font-semibold">동영상 관리</h2>
      <p className="mt-3 text-slate-600">Gumlet 영상 ID, 대본, 자막·썸네일 주소, 연결 전자책과 검수 상태를 등록하고 수정합니다.</p>
      <Link href="/admin/videos" className="mt-4 inline-block text-blue-700">동영상 관리 열기 →</Link>
    </section>
  </main>;
}
