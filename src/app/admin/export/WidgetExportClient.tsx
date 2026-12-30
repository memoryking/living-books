"use client";

import { useState } from "react";
import { SITE_ORIGIN } from "@/lib/site-origin";
import { imwebFooterStyle } from "@/lib/imweb-embed";
import { homeScreenGuideCode } from "@/lib/home-screen-guide";
import linkStatus from '../../../../public/promo/link-status.json';

function PromoLinkStatus({id}:{id:string}) {
  const s=linkStatus.results.find(r=>r.id===id);
  if(!s || (s.status===200&&!s.login)) return null;
  return <p className="mb-4 p-3 rounded-lg bg-amber-50 text-amber-900 text-sm">QR 연결 확인 필요: {s.status!==200 ? `vipup.site/${id}가 현재 ${s.status} 응답입니다. 아임웹에 해당 주소를 연결한 뒤 인쇄·배치해 주세요.` : '현재 로그인 화면으로 이동합니다. 홍보용 공개 소개 페이지로 연결할지 확인해 주세요.'}</p>;
}

interface WidgetData {
  id: string;
  title: string;
  emoji: string;
  subtitle: string;
  html: string;
  charCount: number;
  markdown: string;
}

interface DetailData {
  id: string;
  title: string;
  emoji: string;
  detailHtml: string;
  detailSize: number;
  coverPrompt: string;
  marketingCopy: string;
  thumbnailPrompt: string;
  metaDesc: string;
}

function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      onClick={handleCopy}
      className={`px-4 py-2 rounded-lg font-semibold text-white transition-all text-sm ${
        copied
          ? "bg-green-500"
          : "bg-blue-500 hover:bg-blue-600"
      }`}
    >
      {copied ? "✅ 복사됨!" : label}
    </button>
  );
}

function PreviewModal({
  html,
  title,
  onClose,
}: {
  html: string;
  title: string;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-2xl w-[90vw] h-[85vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="font-bold">{title}</h3>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 text-sm font-medium"
          >
            닫기
          </button>
        </div>
        <iframe
          srcDoc={`<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;padding:0">${html}</body></html>`}
          className="flex-1 w-full border-none"
          title="미리보기"
        />
      </div>
    </div>
  );
}

/* ── 위젯 카드 (전자책 뷰어) ── */
function HanjaStudyCard() {
  const url = `${SITE_ORIGIN}/premium/hanja-memory/read`;
  const code = `${imwebFooterStyle}\n<iframe data-lb-hide-imweb-footer src="${url}" title="그림으로 기억하는 한자 453 — 암기앱" style="display:block;width:100%;height:90vh;height:90dvh;min-height:480px;border:0;" allow="clipboard-write"></iframe>`;
  return <section className="p-5 rounded-xl border border-emerald-300 bg-emerald-50/40" aria-label="한자 암기앱 내보내기">
    <h3 className="font-bold text-lg mb-2">암기앱</h3>
    <p className="text-sm text-gray-600 mb-4">한 글자씩 그림으로 공부하는 화면입니다. 오늘 학습·미리 복습·메타 학습·쓰기 비교를 제공합니다.</p>
    <div className="flex flex-wrap gap-2">
      <CopyButton text={code} label="🔗 암기앱 iframe 코드 복사" />
      <CopyButton text={url} label="학습 화면 주소 복사" />
      <a href="/premium/hanja-memory/read" target="_blank" rel="noreferrer" className="px-4 py-2 rounded-lg border border-gray-300 text-sm bg-white">암기앱 미리보기 ↗</a>
    </div>
    <p className="mt-3 text-xs text-gray-600">PC·태블릿·모바일에서 화면에 맞춘 학습 공간을 제공합니다. 학습 기록은 사용 중인 브라우저에 저장됩니다.</p>
    <p className="mt-2 text-xs text-gray-600">이 iframe 코드를 넣은 아임웹 페이지의 푸터는 숨겨집니다. 기존 위젯은 새 코드로 한 번 교체해 주세요.</p>
  </section>;
}

function WidgetCard({ w }: { w: WidgetData }) {
  const [showCode, setShowCode] = useState(false);
  const iframeCode = `${imwebFooterStyle}\n<iframe data-lb-hide-imweb-footer id="eb-frame-${w.id}" src="${SITE_ORIGIN}/embed/${w.id}" style="width:100%;border:none;overflow:hidden;" scrolling="no"></iframe>
<button id="eb-float-${w.id}" style="position:fixed;bottom:24px;right:24px;background:#2563eb;color:#fff;padding:10px 18px;border-radius:50px;cursor:pointer;font-size:14px;font-weight:600;box-shadow:0 2px 12px rgba(37,99,235,.35);z-index:9999;display:none;border:none;" onclick="var f=document.getElementById('eb-frame-${w.id}');if(f){var t=f.getBoundingClientRect().top+window.pageYOffset;window.scrollTo({top:t,behavior:'smooth'});}">📋 목차</button>
<script>
(function(){
  var f=document.getElementById('eb-frame-${w.id}');
  var fb=document.getElementById('eb-float-${w.id}');
  // iframe 높이, 스크롤 중계
  window.addEventListener('message',function(e){
    if(!e.data)return;
    if(e.data.type==='eb-resize'&&f){
      f.style.height=e.data.height+'px';
    }
    if(e.data.type==='eb-scroll'&&f){
      var iframeTop=f.getBoundingClientRect().top+window.pageYOffset;
      window.scrollTo({top:iframeTop+e.data.offset-80,behavior:'smooth'});
    }
    if(e.data.type==='eb-page-mode'&&f){
      if(e.data.enabled){
        f.style.height=window.innerHeight+'px';
        f.scrollIntoView({behavior:'smooth'});
        document.body.style.overflow='hidden';
        setTimeout(function(){
          if(f.contentWindow){f.contentWindow.postMessage({type:'eb-viewport-height',height:window.innerHeight},'*');}
        },100);
      } else {
        f.style.height='auto';
        document.body.style.overflow='';
      }
    }
  });
  // 부모 스크롤: 진행률 전달 + 플로팅 목차 표시
  window.addEventListener('scroll',function(){
    if(!f)return;
    var rect=f.getBoundingClientRect();
    var iframeTop=rect.top+window.pageYOffset;
    // 플로팅 목차 버튼: iframe 상단에서 400px 이상 스크롤하면 표시
    if(fb){fb.style.display=(window.pageYOffset>iframeTop+400)?'block':'none';}
    // iframe에 스크롤 정보 전달
    if(f.contentWindow){
      f.contentWindow.postMessage({type:'eb-parent-scroll',scrollY:window.pageYOffset,iframeTop:iframeTop,viewH:window.innerHeight},'*');
    }
  });
})();
</script>`;

  return (
    <div className="p-5 rounded-xl border border-gray-200">
      {w.id === 'hanja' && <><h3 className="font-bold text-lg mb-2">전자책</h3><p className="text-sm text-gray-600 mb-4">목차와 전체 본문을 바로 보여줍니다. 스크롤·페이지 넘김 방식이며 ‘꼭 알아야 할 10가지’는 표시하지 않습니다.</p></>}
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-medium text-gray-500">
          전자책 뷰어 위젯 · {(w.charCount / 1024).toFixed(1)}KB
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        {w.id === 'hanja' && <a href="/premium/hanja/read" target="_blank" rel="noreferrer" className="px-4 py-2 rounded-lg border border-gray-300 text-sm">전자책 미리보기 ↗</a>}
        <CopyButton text={w.markdown} label="📝 전자책 내용 복사" />
        <CopyButton text={iframeCode} label="🔗 iframe 코드 복사 (추천)" />
        <CopyButton text={w.html} label="📋 뷰어 코드 복사 (직접)" />
        <button
          onClick={() => setShowCode(!showCode)}
          className="px-4 py-2 rounded-lg border border-gray-300 hover:border-gray-500 text-sm"
        >
          {showCode ? "숨기기" : "코드 보기"}
        </button>
      </div>
      <div className="mt-2 p-3 rounded-lg bg-blue-50 border border-blue-200 text-xs text-blue-800">
        <strong>iframe 추천:</strong> 이 코드를 넣은 아임웹 페이지의 푸터는 숨겨집니다. 기존 위젯은 새 코드로 한 번 교체해 주세요. 이후 전자책 내부 콘텐츠·CSS·JS 수정은 자동 반영됩니다.
      </div>
      {showCode && (
        <pre className="mt-3 p-3 rounded-lg bg-gray-900 text-gray-200 text-xs overflow-auto max-h-60">
          <code>{w.html.slice(0, 2000)}...</code>
        </pre>
      )}
    </div>
  );
}

/* ── 상세페이지 카드 ── */
function DetailCard({
  d,
  onPreview,
}: {
  d: DetailData;
  onPreview: () => void;
}) {
  const [showCode, setShowCode] = useState(false);

  return (
    <div className="p-5 rounded-xl border border-gray-200">
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-medium text-gray-500">
          아임웹 상세페이지 · {(d.detailSize / 1024).toFixed(1)}KB
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        <CopyButton text={d.detailHtml} label="📋 상세페이지 코드 복사" />
        <button
          onClick={onPreview}
          className="px-4 py-2 rounded-lg border border-gray-300 hover:border-blue-400 hover:text-blue-600 text-sm"
        >
          👁 미리보기
        </button>
        <button
          onClick={() => setShowCode(!showCode)}
          className="px-4 py-2 rounded-lg border border-gray-300 hover:border-gray-500 text-sm"
        >
          {showCode ? "숨기기" : "코드 보기"}
        </button>
      </div>
      {showCode && (
        <pre className="mt-3 p-3 rounded-lg bg-gray-900 text-gray-200 text-xs overflow-auto max-h-60">
          <code>{d.detailHtml.slice(0, 2000)}...</code>
        </pre>
      )}
    </div>
  );
}

/* ── 프롬프트/마케팅 카드 ── */
function TextCard({ label, text }: { label: string; text: string }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="p-5 rounded-xl border border-gray-200">
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-medium text-gray-500">{label}</span>
      </div>
      <div className="flex flex-wrap gap-2">
        <CopyButton text={text} label={`📋 ${label} 복사`} />
        <button
          onClick={() => setOpen(!open)}
          className="px-4 py-2 rounded-lg border border-gray-300 hover:border-gray-500 text-sm"
        >
          {open ? "숨기기" : "내용 보기"}
        </button>
      </div>
      {open && (
        <pre className="mt-3 p-3 rounded-lg bg-gray-50 text-gray-700 text-sm overflow-auto max-h-80 whitespace-pre-wrap leading-relaxed">
          {text}
        </pre>
      )}
    </div>
  );
}

/* ── 메인 ── */
export default function WidgetExportClient({
  widgets,
  details,
}: {
  widgets: WidgetData[];
  details: DetailData[];
}) {
  const [previewHtml, setPreviewHtml] = useState<{
    html: string;
    title: string;
  } | null>(null);

  return (
    <main className="max-w-4xl mx-auto px-4 py-12">
      <header className="mb-12">
        <h1 className="text-3xl font-bold mb-2">
          아임웹 위젯 내보내기
        </h1>
        <p className="text-gray-500 mb-4">
          각 책의 코드를 복사해서 아임웹에 붙여넣으세요.
        </p>
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-800">
          <strong>사용법:</strong> 아임웹 관리자 → 디자인 모드 → 코드
          위젯 → HTML 탭에 붙여넣기 → 저장
        </div>
      </header>

      <div className="mb-8 p-5 rounded-xl bg-emerald-50 border border-emerald-300"><h2 className="text-lg font-bold mb-2">전체 홍보카드 인쇄</h2><p className="text-sm mb-3">앞면 홍보카드 + 뒷면 책별 핵심 요약. A5는 긴 쪽 넘김, A4 가로는 짧은 쪽 넘김으로 양면 인쇄하세요. 실제 크기 100% · 먼저 1~2페이지 시험 인쇄.</p><div className="flex flex-wrap gap-3"><a className="underline" href="/admin/promo/all" target="_blank" rel="noreferrer">전체 카드 미리보기 ↗</a><a className="underline" href="/promo/pdf/all-a5.pdf" download>전체 A5 양면 PDF</a><a className="underline" href="/promo/pdf/all-a4.pdf" download>A4 2장 배치 양면 PDF</a><a className="underline" href="/promo/PROMPT.md" download>재사용 제작 프롬프트</a></div></div>
      <div className="mb-8 p-5 rounded-xl border border-gray-200"><h3 className="font-bold mb-3">공개 가이드 홍보카드 3종</h3><div className="flex flex-wrap gap-3">{[['home-medicine','가정 상비약'],['pet-medicine','동물의약품'],['relationships','인간관계']].map(([id,title])=><a className="underline" key={id} href={`/admin/promo/${id}`} target="_blank" rel="noreferrer">{title} 카드 ↗</a>)}</div><p className="mt-3 text-sm text-amber-900">현재 이 3종과 AI 부업의 vipup.site 주소는 404 응답입니다. 주소 연결 후 배치해 주세요. 다른 일부 주소는 로그인이 필요합니다.</p><a className="underline text-sm" href="/promo/link-status.json" target="_blank" rel="noreferrer">전체 QR 목적지 점검 기록</a></div>
      <section className="mb-8 p-5 rounded-xl border border-emerald-300 bg-emerald-50">
        <h2 className="text-lg font-bold mb-2">VIPUP 홈 화면 추가 안내</h2>
        <p className="text-sm mb-3">아임웹 공통 코드의 Body/Footer 영역 또는 VIPUP 첫 화면의 코드 위젯에 한 번 붙여넣으세요. iframe 안이 아닌 아임웹 페이지에 넣습니다.</p>
        <div className="flex flex-wrap gap-3"><CopyButton text={homeScreenGuideCode} label="홈 화면 추가 안내 코드 복사"/><a href="/imweb/home-screen-preview.html" target="_blank" rel="noreferrer" className="underline py-2">안내 미리보기 ↗</a></div>
        <p className="text-sm mt-3">vipup.site 첫 화면(/)에서만 표시합니다. 아이폰·안드로이드·PC별 안내, 닫으면 오늘 하루 숨김·다음날 방문 시 다시 표시, ‘추가했어요’ 선택 시 계속 숨김을 제공합니다. 자동 설치·오프라인 기능은 아닙니다. 이후 안내 수정은 자동 반영됩니다.</p>
      </section>
      {widgets.map((w) => {
        const d = details.find((dd) => dd.id === w.id);
        return (
          <div
            key={w.id}
            className="mb-10 p-6 rounded-2xl border border-gray-200 hover:border-blue-300 transition-all"
          >
            {/* 헤더 */}
            <div className="flex items-center gap-4 mb-4">
              <span className="text-4xl">{w.emoji}</span>
              <div>
                <h2 className="text-xl font-bold">{w.title}</h2>
                <p className="text-gray-500 text-sm">{w.subtitle}</p>
              </div>
            </div>
            <div className="mb-6 flex items-center gap-2">
              <code className="px-2 py-1 bg-gray-100 rounded text-xs text-gray-600 font-mono">{w.id}</code>
              <CopyButton text={w.id} label="📎 ID 복사" />
            </div>

            <PromoLinkStatus id={w.id}/>
            {/* 상품별 내보내기 */}
            <div className="space-y-4">
              {w.id === 'hanja-memory' && <HanjaStudyCard />}
              {w.id !== 'hanja-memory' && <WidgetCard w={w} />}
              <div className="p-5 rounded-xl border border-amber-300 bg-amber-50"><h3 className="font-bold mb-2">A5 양면 홍보카드 · QR + 핵심 요약</h3><p className="text-sm mb-3">앞면 홍보 · 뒷면 책별 요약 · vipup.site/{w.id}</p><div className="flex flex-wrap gap-2"><a className="px-4 py-2 border rounded-lg bg-white text-sm" href={`/admin/promo/${w.id}`} target="_blank" rel="noreferrer">카드 보기·인쇄 ↗</a><a className="px-4 py-2 border rounded-lg bg-white text-sm" href={`/promo/pdf/${w.id}.pdf`} download>A5 양면 PDF 다운로드</a><a className="px-4 py-2 border rounded-lg bg-white text-sm" href={`/admin/promo/${w.id}?layout=a4`} target="_blank" rel="noreferrer">A4에 같은 카드 2장 ↗</a></div></div>

              {d && (
                <>
                  <DetailCard
                    d={d}
                    onPreview={() =>
                      setPreviewHtml({
                        html: d.detailHtml,
                        title: `${d.emoji} ${d.title} — 상세페이지`,
                      })
                    }
                  />
                  <TextCard
                    label="표지 프롬프트"
                    text={d.coverPrompt}
                  />
                  <TextCard
                    label="마케팅문구 (SNS 5종)"
                    text={d.marketingCopy}
                  />
                  <TextCard
                    label="썸네일 프롬프트 (750x750)"
                    text={d.thumbnailPrompt}
                  />
                  <TextCard
                    label="메타 설명 (아임웹 상품)"
                    text={d.metaDesc}
                  />
                </>
              )}
            </div>
          </div>
        );
      })}

      {/* 설치 가이드 */}
      <section className="mt-12 p-6 rounded-2xl bg-gray-50 border border-gray-200">
        <h2 className="text-lg font-bold mb-4">아임웹 설치 가이드</h2>
        <ol className="space-y-3 text-sm text-gray-700">
          <li>
            <strong>1. 전자책 뷰어:</strong> 결제 후 열람되는 보호
            페이지에 코드 위젯으로 붙여넣기
          </li>
          <li>
            <strong>2. 상세페이지:</strong> 쇼핑 상품의 상세 설명에
            HTML로 붙여넣기
          </li>
          <li>
            <strong>3. 표지 프롬프트:</strong> 나노바나나 또는 ChatGPT에
            복사해서 표지 이미지 생성
          </li>
          <li>
            <strong>4. 마케팅문구:</strong> 인스타그램·스레드·블로그에
            홍보용으로 사용
          </li>
          <li>
            <strong>5. 썸네일 프롬프트:</strong> 나노바나나 또는 ChatGPT에 복사해서 750x750 상품 썸네일 생성
          </li>
          <li>
            <strong>6. 메타 설명:</strong> 아임웹 상품 정보의 요약 설명(Meta, 크리테오) 필드에 붙여넣기
          </li>
        </ol>
        <div className="mt-4 p-3 rounded-lg bg-blue-50 border border-blue-200 text-sm text-blue-800">
          <strong>팁:</strong> 상단 고정 메뉴가 있으면 뷰어 CSS의{" "}
          <code className="bg-blue-100 px-1 rounded">
            .eb-bar{"{"}top:0{"}"}
          </code>{" "}
          값을 메뉴 높이만큼 늘려주세요 (예: top:60px).
        </div>
      </section>

      {previewHtml && (
        <PreviewModal
          html={previewHtml.html}
          title={previewHtml.title}
          onClose={() => setPreviewHtml(null)}
        />
      )}
    </main>
  );
}
