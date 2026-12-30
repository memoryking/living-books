This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Cloudflare 전자책 이전 (2026-12-30)

전자책 전용 배포: [이전 절차와 검증 기록](docs/CLOUDFLARE_MIGRATION_2026-12-30.md). Node 24를 사용한다. 한자 암기앱은 새 서비스에서 제외하며 한자 전자책은 유지한다. 기존 Vercel 운영은 DNS·아임웹 전환 완료 전까지 유지한다.

## 암기앱 학습 설계 문서

- [30일 학습 과정 최종 합의·설계 기준](docs/MEMORY_APP_30_DAY_SPEC.md): 한자/영어 독립 앱, 각 1,000개·하루 1시간, 20일 신규+10일 복습, FSRS·박스·미리 복습의 확정/미정 구분. 차기 설계이며 아직 미구현.
- [2026-10-03 논의 기록](docs/MEMORY_APP_DISCUSSION_2026-10-03.md): 요구와 제안의 발전 과정, 정정·보류 사항.
- [기존 미리 복습 구현 기록](docs/PRESTUDY_DESIGN.md): 현재 운영 기준과 과거 검증.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.


2026-10-03 구현 갱신: [학습앱 구현 기록](docs/MEMORY_APP_IMPLEMENTATION_2026-10-03.md)을 최신 동작 기준으로 읽는다. 기존 미리 복습 불변·자율 학습·고정 단계 설명은 과거 구현이다. 공통 원고·HTML/임베딩·전자책 부록 분리는 유지한다.
