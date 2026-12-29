@AGENTS.md

# Claude Code 추가 지침
너는 Claude Code 담당 범위(서버, DB, 배포, 통합)를 맡는다.

- 첫 작업은 DB 연결, 마이그레이션, `GET /api/session`, Vercel 첫 배포다. 작게 끝내고 main에 먼저 합친다.
- DB는 `pg` Pool과 drizzle. Neon의 pooled 연결 문자열을 `DATABASE_URL`로 읽는다.
- 처리 API는 행 잠금 또는 상태 조건 UPDATE로 중복 처리를 막는다.
- 계정 생성, 로그인, 비밀값 입력은 사용자에게 요청한다.
- `feat/domain`이 합쳐지기 전에는 stub 타입에 맞춰 작성한다.
- 다른 담당 브랜치의 PR을 리뷰할 때는 문제를 코멘트로 남기고, 합친 뒤 필요한 수정만 `feat/server`에서 한다.
