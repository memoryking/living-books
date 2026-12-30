import Link from 'next/link';
import {notFound} from 'next/navigation';
import {PREMIUM_BOOKS} from '@/lib/generate-widget';

export const metadata = {title:'전자책 본문 확인 — 관리자',robots:'noindex, nofollow'};

export default async function AdminReader({params}:{params:Promise<{bookId:string}>}) {
  const {bookId}=await params;
  const book=PREMIUM_BOOKS.find(item=>(item.id==='hanja-memory'?'hanja':item.id)===bookId);
  if(!book)notFound();
  return <main className="flex h-dvh flex-col bg-white">
    <header className="flex shrink-0 flex-wrap items-center gap-4 border-b px-5 py-3">
      <Link href="/admin" className="text-sm font-semibold text-blue-700">← 전자책 목록</Link>
      <h1 className="text-sm font-semibold">{book.title}</h1>
      <span className="text-xs text-slate-500">관리자 본문 확인</span>
    </header>
    <iframe src={`/embed/${bookId}`} title={`${book.title} 본문`} className="min-h-0 w-full flex-1 border-0" allowFullScreen />
  </main>;
}
