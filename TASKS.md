# 작업 목록

## 0. 준비 (사용자)
- [x] GitHub 공개 저장소 asset-check 생성 (push는 workflow 권한 대기)
- [x] Neon 프로젝트 생성(ap-southeast-1), 마이그레이션 적용 완료
- [x] Vercel 프로젝트 연결(asset-check), DATABASE_URL·SESSION_SECRET 등록(Production, Preview), 리전 sin1
- [ ] Vercel 프로젝트를 GitHub 저장소와 연결: 자동 연결 실패(Vercel GitHub App 설치 필요, 사용자 조치)
- [ ] Vercel 배포 보호(Vercel Authentication) 끄기 — 공개 URL 접속용, 대시보드에서 사용자가 설정
- [ ] Codex에 저장소 연결, 설치 명령 `npx -y npm@11 ci`

## 1. Claude Code (feat/server)
- [x] DB 연결, 마이그레이션, 세션 (GET /api/session 로컬과 Vercel 프리뷰 검증 완료)
- [ ] 업로드 API(POST /api/batches, 도메인 parseWorkbook 대기)
- [x] 조회 API: batches/latest, findings(목록·상세), assets, audit, errors (workspace 제한, 단위 테스트)
- [ ] 처리 API와 재대조, 이력, 오류 기록, 다운로드, 초기화
- [ ] API 테스트(SPEC 9): DB 통합 테스트는 TEST_DATABASE_URL 준비 후
- [x] 인수인계 문서: HANDOFF.md

## 2. Codex A (feat/domain)
- [ ] parseWorkbook
- [ ] reconcile, allowedActions, applyAction
- [ ] expected.json 일치 테스트와 경계 테스트

## 3. Codex B (feat/ui)
- [ ] 레이아웃과 공통 컴포넌트
- [ ] 화면 5개와 상태 표시

## 4. 통합과 검증
- [ ] domain → server → ui 순서로 병합
- [ ] 공개 URL 시나리오 확인(시크릿 창, 다른 브라우저)
- [ ] README에 실제 테스트 결과, URL, 화면 캡처
