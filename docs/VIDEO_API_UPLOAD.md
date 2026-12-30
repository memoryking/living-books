# 영상 제작 후 API 자동 저장

## 한 번 설정

프로젝트 루트 `.env.gumlet.local`에 `GUMLET_API_KEY`와 `GUMLET_WORKSPACE_ID`를 입력한다. 관리자 등록 인증은 기존 `.env.cloudflare-admin.local`의 `EBOOK_ADMIN_AUTH`를 사용한다. 둘 다 Git 제외 파일이다. 키를 클라이언트 코드·원고·로그에 복사하지 않는다.

Gumlet API 키와 영상 workspace ID가 필요하다. collection/source ID와 같은 ID지만 최신 요청은 workspace_id를 사용한다. 실제 계정 키가 없으면 업로드는 실행하지 않는다.

## 제작 완료 후 실행

```powershell
npm run video:upload -- outputs/my-video.mp4 outputs/my-video.json
```

JSON 예시:

```json
{
  "title": "영상 제목",
  "book_id": "business-model",
  "summary": "영상 소개",
  "transcript_file": "my-video-script.txt",
  "captions_url": "",
  "thumbnail_url": ""
}
```

transcript_file은 JSON 파일 위치 기준이다. 직접 transcript 문자열로 넣어도 된다. 자막/썸네일 주소는 관리자 기록이며 Gumlet의 플레이어 설정을 자동 변경하지 않는다.

영상 렌더링 성공과 내용 검수 후 위 명령을 실행한다. 파일은 Gumlet이 발급한 URL에 직접 PUT하므로 전자책 Worker를 통과하지 않는다. Gumlet ready 상태 확인 후 관리자 API에 **초안**으로 등록한다. 검수 완료·유료 공개·포인트 사용은 자동 승인하지 않는다.

## 이어서 실행 및 오류

- 동일 파일과 workspace의 진행 기록은 Git 제외 `artifacts/video-uploads/`에 저장한다. 업로드 중 signed URL이 포함될 수 있으므로 공유하지 않는다.
- 같은 명령 재실행 시 기존 asset ID로 이어간다. 등록 응답이 유실되어도 Idempotency-Key로 중복 레코드를 방지한다. 이미 등록된 제목/본문은 재실행으로 덮어쓰지 않는다. 관리자에서 수정한다.
- Gumlet 생성 응답이 불확실하면 중복 생성 대신 중단한다. Gumlet에서 생성 여부를 확인한 뒤 진행 기록을 복구한다. 진행 기록을 무조건 삭제하고 재실행하지 않는다.
- 변환 대기가 10분을 넘으면 기존 상태를 보존하고 종료한다. 같은 명령으로 다시 확인한다.
- 중단 후 `.lock`이 남으면 실행 중인 작업이 없는지 확인한 뒤 해당 lock만 제거한다.
- 5GB 초과 파일은 별도 multipart 구현이 필요해 거부한다. 1GB 초과에는 Gumlet이 multipart를 권장하므로 가능하면 렌더 파일을 작게 분할한다.
- 원본 제작 파일은 로컬에 유지한다. 이 명령은 원본을 삭제하지 않는다.

## 공식 참조

- https://docs.gumlet.com/developers/vod-developers-section/direct-upload
- https://docs.gumlet.com/developers/vod-developers-section/video-asset-status

## 검증 상태

모의 API 검사: 업로드/등록, 재실행 중복 방지, 등록 실패 복구, 불확실한 생성 중단, 변환 실패 시 등록 거부, 비밀값 미출력. 실제 Gumlet 업로드는 계정 키와 사용자 영상 파일을 지정한 후 검증한다.
