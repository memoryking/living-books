import Bookstore from '@/components/Bookstore';
export const metadata={title:'비법서재 — 무료 전자책 서점',robots:'noindex, nofollow'};
export default async function Page({params}:{params:Promise<{slug?:string[]}>}) {
 const {slug}=await params;
 return <Bookstore key={slug?.[0] || 'home'} initialId={slug?.[0] || ''}/>;
}
