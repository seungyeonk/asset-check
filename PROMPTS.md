# 도구별 작업 지시문

순서: 0 준비 → 1 → (2, 3, 4 동시) → 5 → 6. 각 도구는 새 대화에서 시작한다.

## 1. Claude Code: 첫 배포 (먼저, 혼자)
```
CLAUDE.md, SPEC.md, TASKS.md를 읽고 feat/server 브랜치에서 시작해.
DB 연결(src/db/client.ts), 마이그레이션 적용, 서명 쿠키 세션, GET /api/session을 구현해.
typecheck, test, build를 통과시키고 PR을 만들어. 내가 해야 할 일(환경변수 입력 등)은 순서대로 짧게 알려줘.
계획 설명은 짧게 하고 바로 구현해.
```

## 2. Codex A: 대조 규칙
```
AGENTS.md와 SPEC.md 2~5장, src/contracts/domain.ts를 읽어. 너는 Codex A야.
src/domain/**와 tests/domain/**만 수정해. src/domain/index.ts의 stub 4개를 구현해(export 이름과 타입 유지).
public/sample.xlsx와 fixtures/invalid-rows.xlsx를 읽는 테스트를 만들고 결과가 fixtures/expected.json과 정확히 일치해야 해.
0012와 12 구분, 퇴사일과 기준일이 같은 경우, APPLY 금지, 잘못된 머리글, 1,001행도 테스트해.
기대값 파일을 바꿔서 통과시키지 마. 명세가 모호하면 가정을 PR에 적어.
typecheck, test, build 통과 후 feat/domain PR을 만들어.
```

## 3. Codex B: 화면
```
AGENTS.md와 SPEC.md 6~8장, src/contracts/api.ts를 읽어. 너는 Codex B야.
src/app/layout.tsx, src/app/globals.css, src/app/(ui)/**, src/components/**만 수정해. 패키지는 추가하지 마.
화면 5개를 API 계약대로 fetch로 연결해. 서버가 아직 없어도 빌드되게 하고 가짜 성공 데이터는 넣지 마.
사내 업무 시스템처럼 밀도 있는 표, 상태 배지, 상세 패널, 확인창, 빈 상태/로딩/오류/권한 없음 상태를 만들어.
typecheck, test, build 통과 후 feat/ui PR을 만들어.
```

## 4. ChatGPT: 검토 (저장소 수정 없음, SPEC.md 첨부)
```
너는 사내 전산팀장이야. 첨부한 SPEC.md에서 실무자가 헷갈릴 규칙, 빠진 예외, 면접에서 공격받을 결정을 중요도순 5개만 알려줘.
오늘 안에 배포해야 하니 각 항목을 "지금 고칠 것"과 "2차"로 나눠.
```

## 5. Claude Code: API 완성과 통합
```
SPEC.md 5~7장의 API를 모두 구현하고 tests/api에 SPEC 9장의 API 테스트를 작성해. 테스트 DB는 Neon의 별도 브랜치를 써(TEST_DATABASE_URL, 없으면 건너뛰고 그 사실을 알려줘).
feat/domain, feat/ui PR을 리뷰해. 문제를 알려주고, 내가 확인하면 domain, server, ui 순서로 합쳐.
배포된 URL에서 SPEC 9장 시나리오를 확인하고 실패를 고쳐.
```

## 6. Claude Code: 마무리
```
README.md를 채워. 실제로 실행한 테스트 명령과 결과만 적고, 배포 URL, 구조, 해결한 문제(실제 커밋 근거), 한계를 넣어.
"내가 한 일과 AI가 한 일"은 초안 표만 만들고 내 역할은 비워 둬.
```
