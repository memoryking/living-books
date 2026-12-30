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
$env:NEXT_PUBLIC_SITE_ORIGIN='https://books.vipup.site'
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

## 전용 도메인 연결 완료 · 2026-12-30

가비아 등록과 아임웹 네임서버를 유지한다. 외부 DNS의 서브도메인을 지원하는 Pages 프로젝트 `living-books-domain`을 도메인 입구로 배포하고, `EBOOK` Service Binding으로 기존 `living-books` Worker에 전달한다. 앱 실행은 Worker가 담당한다.

1. 아임웹 DNS 기본 A 레코드 2개와 SPF TXT 1개를 확인했다. 기존 기록은 변경하지 않았다.
2. Pages에 `books.vipup.site`를 등록한 후 아임웹 DNS에 CNAME `books.vipup.site` → `living-books-domain.pages.dev`만 추가했다.
3. 권한 DNS 응답과 Cloudflare 도메인/인증서 상태 `active`를 확인했다.
4. `NEXT_PUBLIC_SITE_ORIGIN=https://books.vipup.site`로 재빌드·배포했다. Worker 버전 `6ae557f4-6b99-4e1a-9910-e4a8474e0992`.
5. 새 도메인에서 전자책 31종, 가이드, 뷰어 JS, 관리자 401, 암기앱 410, 출석 API 503 검사가 통과했다.

Pages 입구만 변경한 경우 `cloudflare/pages`에서 `npx wrangler pages deploy --branch main`을 실행한다. 기존 프로젝트에는 `--force`를 사용하지 않는다. 일반 원고·앱 변경은 위 Worker 빌드/배포 명령만 실행한다.

참조: https://developers.cloudflare.com/pages/configuration/custom-domains/ 및 https://developers.cloudflare.com/pages/functions/bindings/

## 아임웹 연결 전환

- 전자책 30개 페이지와 사용 가이드 1개 코드 위젯의 `https://living-books-beta.vercel.app`을 `https://books.vipup.site`로 교체하고 게시했다.
- 작업 전 위젯 코드와 메뉴 목록을 `artifacts/cloudflare-20261230/`에 백업했다. 변경 전후 코드 대조에서 주소 교체 외 코드 변경은 없었다. 아임웹 저장 과정에서 빈 `link` 메타데이터가 추가된 위젯은 있다.
- 메뉴 접근권한과 동영상 코드는 변경하지 않았다. 한자 암기앱 페이지는 제외했다.
- 복구 시 해당 백업의 코드만 원래 위젯에 저장·게시한다. 기존 Vercel 서비스는 복구용으로 유지한다.

## GitHub 자동 배포

Cloudflare Workers Builds에 `memoryking/living-books`를 연결했다. 운영 브랜치는 `cloudflare-ebooks-20261230`이며 이 브랜치에 push하면 빌드와 검사를 거쳐 `living-books` Worker에 배포한다. `master`는 기존 Vercel 복구용이며 Cloudflare 운영 배포를 트리거하지 않는다.

- Node: `.node-version` 및 빌드 변수 `NODE_VERSION=24`.
- 루트 디렉터리: `/`.
- 빌드 명령: `npm run cf:build && node scripts/test-cloudflare-boundary.mjs && node scripts/check-cloudflare-secrets.mjs`.
- 배포 명령: `npm run cf:deploy`.
- GitHub 앱의 선택 저장소에 `living-books` 접근 권한이 필요하다.
- 관리자 인증값은 Worker 런타임 Secret에만 유지하며 GitHub 소스나 빌드 변수로 복사하지 않는다. 산출물 검사는 CI 환경의 비밀값도 검사한다.
- 고정된 Pages 입구는 Worker Service Binding을 사용하므로 일반 앱·원고 수정 시 별도 Pages 배포가 필요 없다. Pages 입구 코드 변경에만 위 수동 명령을 사용한다.
- 운영 확인: Cloudflare 배포 화면에서 push한 커밋의 성공을 확인한 뒤 `books.vipup.site`의 전자책·가이드·관리자 접근 보호를 확인한다. 실패 시 로그의 해당 단계를 수정하고 같은 브랜치에 push한다.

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
- 최초 이전은 수동 배포로 검증했으며, 이후 GitHub 자동 배포로 전환했다. 운영 절차는 위 GitHub 자동 배포 항목을 따른다.
