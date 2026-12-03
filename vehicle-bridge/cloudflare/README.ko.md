# 스마트폰 전용 배포 — Cloudflare Workers

PC 없이 Android/iPhone 브라우저에서 배포할 수 있는 서버리스 OAuth 1차 브리지입니다.
Hyundai OAuth 후속 API(제3자 제공 동의, 차량 목록, DTE/누적거리)는 아직 구현하지 않았습니다.

## 준비물
- Cloudflare 계정 (무료 Workers 플랜으로 시작 가능)
- Hyundai Developers의 Client ID / Client Secret
- Workers KV namespace
- 32바이트 무작위 암호화 키 (Base64)
- Cloudflare가 배포한 HTTPS Worker 주소

## 모바일 브라우저 배포
1. https://dash.cloudflare.com 접속 및 가입/로그인
2. Workers & Pages → Create application → Create Worker
3. 이름을 `ioniq6-auren-bridge`로 지정하고 Deploy
4. Worker의 Edit Code에서 이 폴더의 `worker.js` 전체 내용을 붙여넣고 Deploy
5. Worker Settings → Bindings → KV namespace binding 추가. Variable name은 `TOKENS`, 새 KV namespace 생성/선택
6. Settings → Variables and Secrets에서 다음 항목 추가:
   - `HYUNDAI_CLIENT_ID` (일반 변수)
   - `HYUNDAI_CLIENT_SECRET` (Secret)
   - `HYUNDAI_REDIRECT_URI` (일반 변수; 배포 후 실제 주소 + `/oauth/callback`)
   - `TOKEN_ENCRYPTION_KEY` (Secret; 32 random bytes의 Base64)
   - 선택: `HYUNDAI_OAUTH_BASE` = `https://prd.kr-ccapi.hyundai.com`
7. Generate a 32-byte key using a trusted password manager's random-byte generator; encode as Base64. Never use a human password.
8. Register the exact `HYUNDAI_REDIRECT_URI` in Hyundai Developers > Project Settings > Account API Redirect URL. URL must match exactly.
9. After settings are saved and deployed, open `https://<worker-host>/health`, then `/login`.
10. Complete Hyundai login and vehicle access approval. Check `/status`. It should show token_received.

## GitHub-based deployment alternative
Cloudflare Workers Builds can connect a GitHub repo and deploy on pushes. Set the root directory to `vehicle-bridge/cloudflare` if supported in the build settings. For a first phone-only setup, Dashboard → Create Worker → Edit Code is simpler and avoids CLI.

## Security
- Secret and tokens are not embedded in this repository or returned by routes.
- OAuth state is random, one-time, and expires after five minutes.
- Tokens are AES-GCM encrypted before storage in KV.
- Do not expose /status or KV binding to public integrations; add an owner authentication gate before using this beyond the initial personal test.
- This is a development bridge, not a production multi-user service.
- Never enable vehicle-control endpoints in this bridge.
