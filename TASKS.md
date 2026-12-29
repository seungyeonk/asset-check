# 작업 목록

## 0. 준비 (사용자)
- [ ] GitHub 공개 저장소 asset-check 생성, 시작 키트 push
- [ ] Neon 프로젝트 생성(Singapore), 연결 문자열 확보
- [ ] Vercel에 저장소 연결, `DATABASE_URL`, `SESSION_SECRET` 입력, 함수 리전 sin1
- [ ] Codex에 저장소 연결, 설치 명령 `npx -y npm@11 ci`

## 1. Claude Code (feat/server)
- [ ] DB 연결, 마이그레이션, 세션, 첫 배포
- [ ] 업로드, 조회 API
- [ ] 처리 API와 재대조, 이력, 오류 기록, 다운로드, 초기화
- [ ] API 테스트(SPEC 9)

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
