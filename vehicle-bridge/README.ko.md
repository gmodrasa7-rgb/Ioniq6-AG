# Ioniq6-AUREN 읽기 전용 연결 브리지 (초기 단계)

## 현재 구현 범위
- Hyundai Developers 공식 문서의 OAuth 로그인 인증 URL과 Authorization Code 교환 흐름 구현
- 무작위 OAuth state 생성 및 콜백 검증
- Client Secret / Authorization Code / Token / 응답 본문을 로그나 화면에 출력하지 않음
- 토큰은 프로세스 메모리에만 보관 (서버 재시작 시 소멸)
- 원격 제어 엔드포인트 없음

## 아직 구현하지 않은 항목
- 현대차 제3자 개인정보 제공 동의 요청 API
- 데이터 API Redirect 처리
- 차량 목록 조회 및 carId 획득
- DTE/누적거리/EV 배터리 데이터 조회
- 영구 토큰 저장 및 자동 갱신
- ChatGPT MCP 연결

위 항목은 공식 API 세부 규격 및 실제 콘솔 설정을 확인한 후 별도 구현한다. 현재 코드는 실차 데이터 수집 완료를 의미하지 않는다.

## 준비
1. Node.js 20 이상 설치
2. 이 폴더에서 `npm install`
3. `.env.example`을 `.env`로 복사
4. 현대차 콘솔의 Client ID를 로컬 `.env`에 입력
5. 새 Client Secret은 소유자 PC의 로컬 `.env`에만 입력
6. 현대차 프로젝트 설정의 Account API Redirect URL과 `HYUNDAI_REDIRECT_URI`가 문자 단위로 일치해야 한다.
7. Redirect URL은 실제로 접근 가능한 HTTPS 주소여야 한다. 도메인/HTTPS 터널을 준비하기 전에는 콘솔에 임의 주소를 등록하지 않는다.

## 실행
`npm start`

브라우저에서 `/health`로 상태 확인 후 `/login`으로 인증을 시작한다. 성공 여부는 `/status`에서 민감정보 없이 확인한다.

## 보안
- `.env`는 절대 GitHub에 올리지 않는다.
- Client Secret을 채팅, 스크린샷, 이메일 본문, 이슈에 붙이지 않는다.
- 현재 OAuth 서버는 로컬 loopback에만 바인딩한다. 외부 공개 시 인증, HTTPS 종료, 요청 제한, CSRF 방어, 안전한 비밀 저장을 추가해야 한다.
- 개발 테스트용 코드이며 프로덕션 배포용이 아니다.
