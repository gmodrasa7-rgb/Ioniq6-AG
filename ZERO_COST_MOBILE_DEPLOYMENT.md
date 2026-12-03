# 완전 무료 우선 운영안 — Ioniq6-AUREN (2026-12-03)

## 결론
개인 개발·저빈도 읽기 전용 실차 데이터 수집은 다음 무료 등급 조합으로 0원에 시작할 수 있다. 다만 모든 서비스가 영구 무료라는 보장은 없으며, 무료 한도·정책은 변경될 수 있다. 현대차 FAQ는 현재 개발 API 사용이 무료라고 안내하지만 프로젝트별 일일 호출 제한이 있고, 상용화 시 과금 협의가 가능하다고 명시한다.

## 무료 구성요소
| 구성 | 무료 경로 | 근거/한계 |
|---|---|---|
| Hyundai Developers | 개발 프로젝트 | 현재 API 무료. 프로젝트별 일일 호출 제한. 상용화는 과금 협의 가능 |
| 실행 서버 | Cloudflare Workers Free | 100,000 requests/day, 10 ms CPU/request, 128 MB memory |
| 서버 주소 | workers.dev | 별도 도메인 구매 없이 Cloudflare가 제공하는 무료 서브도메인 |
| 소량 토큰 저장 | Workers KV Free | 100,000 reads/day, 1,000 writes/day, 1,000 deletes/day, 1 GB storage |
| 코드/버전관리 | GitHub Free | 공개 저장소와 소스 버전관리. Secret은 저장 금지 |
| ChatGPT | 수동 파일/화면 기반 | ChatGPT Free에서 이 Worker에 대한 실시간 custom MCP 직접 연결은 현재 이 구성만으로 제공되지 않음 |

공식 근거:
- Hyundai FAQ: https://developers.hyundai.com/web/v1/hyundai/faqs
- Hyundai API guide: https://developers.hyundai.com/web/v1/hyundai/guide_api
- Cloudflare Workers limits: https://developers.cloudflare.com/workers/platform/limits/
- Cloudflare Workers pricing/KV: https://developers.cloudflare.com/workers/platform/pricing/
- workers.dev: https://developers.cloudflare.com/workers/configuration/routing/workers-dev/
- Cloudflare Dashboard deploy: https://developers.cloudflare.com/workers/get-started/dashboard/

## 비용이 발생하지 않도록 하는 규칙
1. Cloudflare Workers Free만 선택하고 Paid로 업그레이드하지 않는다.
2. workers.dev 서브도메인을 사용하고 유료 도메인을 구매하지 않는다.
3. Cloudflare KV 무료 한도 내에서만 사용한다.
4. Workers spending limit / billing 설정을 확인하고 유료 사용이 발생하지 않도록 유료 플랜 및 유료 애드온을 활성화하지 않는다. Free 한도 초과 시 요청/저장이 실패할 수 있다.
5. Hyundai Developers는 개발 프로젝트만 사용하고 상용화 신청을 하지 않는다.
6. GitHub Free만 사용하고 유료 CI/CD, 유료 Actions 추가 사용을 하지 않는다.
7. API polling을 최소화한다. 첫 실증은 수동 호출/낮은 빈도로 시작한다.
8. 모바일 통신 데이터는 통신사 요금제에 따라 비용이 발생할 수 있으므로 Wi-Fi 사용을 권장한다.
9. ChatGPT 유료 플랜, 외부 유료 API, 유료 DB, 유료 도메인, VPS, 별도 PC는 사용하지 않는다.

## 구현 상태 및 중요한 수정
- Cloudflare Worker OAuth 초기 코드 작성됨.
- OAuth state를 KV에 쓰고 곧바로 읽던 설계를 제거하고, KV의 전파 지연에 의존하지 않는 HMAC 서명형 5분 state 검증으로 변경함.
- 토큰은 AES-GCM 암호화 후 KV에 저장.
- Secret은 Cloudflare Worker Secret에만 입력하고 GitHub/ChatGPT에 다시 붙여넣지 않는다.
- Worker 코드는 OAuth 계정 인증과 토큰 교환만 수행한다. 제3자 제공 동의, 데이터 API Redirect 처리, 차량 목록(carId), DTE/odometer 조회는 아직 구현되지 않았다.
- 현재 /status는 민감 토큰을 반환하지 않지만 공개 URL이다. 상태정보 노출을 줄이려면 owner 인증을 추가하기 전까지 URL을 공유하지 않는다.
- 실제 배포, OAuth 실인증, 실차 API 호출은 아직 수행되지 않았다.

## 무료 구현의 남은 작업
1. 스마트폰 브라우저로 Cloudflare 계정 및 Worker 생성.
2. workers.dev 무료 주소 할당.
3. Worker code 배포 및 KV binding 생성.
4. Client ID, Client Secret, AES key를 Cloudflare Secrets에 등록.
5. Hyundai Console의 Account API Redirect URL에 정확한 Worker callback URL 등록.
6. OAuth 인증 후 제3자 제공 동의 요청/Redirect를 공식 규격대로 구현.
7. vehicle list 호출로 carId 획득.
8. DTE/odometer/EV battery/charging status 중 한 개씩 수동 조회.
9. 응답의 errCode, unit, timestamp, retrieval time을 검증한 뒤 AUREN으로 최소 저장.
10. 무료 한도·오류율을 기록하며 자동 폴링은 나중에 결정.

## 제한 및 사실 경계
- 0원은 현재 무료 등급/개발 사용 한도 안에서의 운영 목표이지 영구적인 요금 보장이 아니다.
- 무료 한도 초과 시 과금되지 않도록 무료 플랜만 유지하면 기능이 실패/중단될 수 있다.
- Hyundai API 개발 호출량의 정확한 일일 숫자는 공개 FAQ만으로 확인되지 않는다. 개발가이드/콘솔 또는 Hyundai 기술지원으로 프로젝트별 한도를 확인해야 한다.
- 차량 원격제어 API는 이 설계에 포함되지 않는다. 승인된 데이터 조회 API가 차량 제어 권한을 의미하지 않는다.
- ChatGPT와의 실시간 양방향 MCP 연결은 Free 플랜에서 보장되지 않는다. 1차 목표는 무료 Worker에 차량 데이터를 수집하고 필요 시 ChatGPT에 안전한 요약만 전달하는 것이다.
- 스마트폰 자체의 데이터 통신 요금은 별도이며 무료 서버 구성으로 면제되지 않는다.
