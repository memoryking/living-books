import {PREMIUM_BOOKS} from '@/lib/generate-widget';
import VideoManager from './VideoManager';
export const metadata={title:'동영상 관리 — 비법연구소',robots:'noindex, nofollow'};
export default function VideosPage(){return <VideoManager books={PREMIUM_BOOKS.map(b=>({id:b.id==='hanja-memory'?'hanja':b.id,title:b.title}))}/>;}
