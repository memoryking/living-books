# 전자책 Cloudflare 이전

사용자 결정: 한자 암기앱은 사용 중단. 한자 전자책과 공통 원고·그림은 유지한다. 목표 주소는 `https://books.vipup.site`다. 도메인은 가비아에서 구매했고 현재 DNS는 아임웹의 `ans1~4.hostcocoa.com`이다.

## 배포 범위

- 전자책 31종, HTML 뷰어, `/embed/{bookId}`, 사용 가이드, 상품 상세페이지와 관리자 내보내기.
- Cloudflare에서는 `/premium/hanja-memory` 하위와 `/embed/hanja-memory`를 410으로 응답한다. `/embed/hanja` 및 그림 자산 `/hanja-memory/*`는 유지한다.
- 관리자 내보내기에서 암기앱을 제외한다. 기존 원고와 암기앱 코드는 삭제하지 않는다.
- 기존 Vercel/아임웹 연결을 새 서비스 검증·DNS 준비 전에 교체하지 않는다.

## 실행

Node 24를 사용한다. Windows Node 22.19에서는 OpenNext 빌드 도중 네이티브 프로세스가 종료되어 Node 24로 검증한다.

```powershell
npm ci
$env:NEXT_PUBLIC_SITE_ORIGIN='https://living-books.memoryking.workers.dev'
npm run cf:build
node scripts/test-cloudflare-boundary.mjs
node scripts/check-cloudflare-secrets.mjs
npm run cf:deploy
```

기존 Windows Node를 변경하지 않고 빌드하려면 `npx --package=node@24 node scripts/cloudflare-build.mjs`를 사용한다. `.env*`는 빌드 중 임시 보관 후 finally에서 복원한다. 중단으로 남은 `artifacts/cloudflare-env-backup/`가 있으면 원래 이름으로 복원한 뒤 재실행한다. 비밀값을 OpenNext `next-env.mjs`에 포함하지 않는다. 빌드 산출물과 자격증명은 Git에 넣지 않는다.

`scripts/build-ebook-content.mjs`가 기존 Markdown 원고를 빌드 입력 JSON으로 묶는다. 생성 JSON은 원고가 아니며 직접 편집하지 않는다.

## 새 서비스 접근 보호

- `/admin/*`는 Worker Secret `EBOOK_ADMIN_AUTH`에 저장한 Basic 인증 헤더와 일치해야 접근한다. 없으면 닫힌 상태(401)다. 관리자 인증은 TLS에서만 사용한다.
- 기존 `/api/checkin`에는 사용자 인증 없이 삭제·포인트 변경을 처리하는 코드가 있다. Cloudflare에서는 503으로 비활성화하며 외부 DB 키를 이전하지 않는다. 재개 전 인증된 사용자 소유권과 관리자 권한 검증이 필요하다.
- iframe 허용 도메인 제한은 구매자 인증을 대체하지 않는다. 이번 작업은 기존 아임웹 접근 통제 방식을 유지하는 호스팅 이전이며 독립 결제/구매자 인증 구현은 아니다.

## 전용 도메인 연결 대기

현재 연결된 Cloudflare 계정에 `vipup.site` zone이 없다. Workers Custom Domain은 해당 계정의 활성 Cloudflare zone이 필요하다. 단순히 외부 DNS에 workers.dev CNAME만 추가하는 것으로 완료되지 않는다.

1. 아임웹 DNS의 전체 레코드(A/CNAME/MX/TXT 등)를 확보한다. 공개 DNS 질의만으로 전체 레코드를 확정하지 않는다.
2. Cloudflare에 같은 기록을 준비하고 아임웹 웹사이트 레코드는 DNS only로 보존한다.
3. 기록 대조 및 DNSSEC 확인 후 가비아 네임서버 변경을 승인받아 수행한다. 가비아 도메인 소유·등록은 유지된다.
4. zone 활성화 후 Workers Custom Domain `books.vipup.site`를 연결한다.
5. `NEXT_PUBLIC_SITE_ORIGIN=https://books.vipup.site`로 재빌드하고 아임웹 iframe·복사 HTML의 기존 Vercel 주소를 새 주소로 교체한다.
6. 본문·이미지·하단 전환·목차·관리자·가이드를 확인한 뒤 기존 호스팅 정리를 결정한다.

GitHub master의 기존 Vercel 자동 배포와 충돌하지 않도록 Cloudflare 이전은 별도 브랜치에서 준비한다. Cloudflare용 자동 빌드 연결이 완료되기 전에는 위 명령으로 배포한다.

## 완료한 시험 배포 및 검증

- 시험 주소: `https://living-books.memoryking.workers.dev`.
- 배포 버전: `4d3441c9-97a6-4b8f-bdf3-9f292e222875` (이후 관리자 Secret 설정).
- 전체 원고 31종의 embed 응답 200, 첫 본문 존재 확인.
- 일반 전자책과 한자 전자책의 하단 세로/페이지 전환을 브라우저에서 검증. 모바일 390×844에서 버튼 높이 44px, 화면 내 표시 확인.
- 그림 자산·가이드·목록 API 200. 관리자 비인증 401/인증 200. 암기앱 410. 출석 API 503.
- 원고는 수정하지 않았으며 생성 산출물에도 원고 내용 변경 없음.
- 배포 산출물 1,723개 텍스트 파일에 로컬 설정의 API 키·토큰·관리자 인증값이 포함되지 않았음을 검사.
- `npm audit` 0건. Next 16.5.3, OpenNext 1.21.2, Wrangler 4.177.0, Terser 5.51.4 override 사용.
- 관리자 자격증명은 Git 제외 파일 `.env.cloudflare-admin.local`에만 보관하고 Cloudflare Secret에 등록. 원본 외부 DB 자격증명은 이전하지 않음.
- 아직 미완료: 전용 도메인 DNS 연결, 아임웹 저장 코드 교체, Cloudflare 자동 배포 연결. 현재 시험 배포는 기본 주소로 빌드되어 있음.
