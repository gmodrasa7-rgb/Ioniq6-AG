# I6 Hyundai OAuth Bridge (bootstrap only)

This Worker is a server-side OAuth bootstrap for Hyundai Developers. It does not yet call vehicle data endpoints or issue vehicle commands.

## Security model
- Client secret and token-encryption key are Cloudflare Worker Secrets, never browser/PWA values.
- OAuth state is random, hashed in D1, bound to a Secure/HttpOnly/SameSite=Lax cookie, expires after 10 minutes and is consumed once.
- Authorization-code exchange occurs server-side.
- Access/refresh tokens are encrypted with AES-256-GCM before storage in D1.
- Only a connection-status summary is returned to the browser. Token values are never returned.\n- Owner session is hashed in D1, expires after 30 days, and is required for status, refresh and local disconnect routes.\n- `POST /api/refresh` rotates the OAuth token bundle server-side when a refresh token is available.
- `POST /api/disconnect` deletes locally stored tokens; it does not claim to revoke Hyundai consent. Revoke consent using Hyundai's official account flow.
- No data API read endpoint is enabled yet. No actuator or remote-driving endpoint exists.

## Deployment prerequisites (not performed)
1. Create a Cloudflare account and remain on the Free plan; do not upgrade.
2. Create D1 database and replace the placeholder `database_id` in `wrangler.toml`.
3. Register exact redirect URI `https://<worker-subdomain>.workers.dev/oauth/callback` in Hyundai Developers account and data API project as required.
4. Set Worker secrets using Wrangler:
   - `HYUNDAI_CLIENT_ID`
   - `HYUNDAI_CLIENT_SECRET`
   - `HYUNDAI_REDIRECT_URI`
   - `TOKEN_ENCRYPTION_KEY` (base64 of 32 cryptographically random bytes)
5. Apply D1 migration and deploy only after reviewing the Worker and Hyundai project permissions.

## Commands
```sh
cd worker
npm test
npm run check
npx wrangler d1 create i6-hyundai-bridge
npx wrangler d1 migrations apply i6-hyundai-bridge --remote
npx wrangler secret put HYUNDAI_CLIENT_ID
npx wrangler secret put HYUNDAI_CLIENT_SECRET
npx wrangler secret put HYUNDAI_REDIRECT_URI
npx wrangler secret put TOKEN_ENCRYPTION_KEY
npx wrangler deploy
```

Never paste credentials into chat, GitHub, issue comments, source files or screenshots. The above commands are instructions only; no Cloudflare account has been accessed or deployment performed.

## Limits and cost boundary
Cloudflare Workers Free currently documents 100,000 requests/day and 10 ms CPU per invocation; D1 Free documents 5 million rows read/day, 100,000 rows written/day and 5 GB total storage. Exceeding free quotas can make requests fail. The Free plan does not imply unlimited service or a durability guarantee. Do not enable paid billing or upgrade without explicit approval.


## Hyundai data API boundary
The Worker currently implements Account API OAuth only. Hyundai requires a second third-party personal-data consent stage and separate Data API redirect/callback configuration before data responses. The first candidate read-only endpoints are car list, DTE and odometer; these are not real-time signals. Vehicle location is intentionally excluded until location-based service legal requirements are met. No raw Hyundai data is currently stored in AUREN.
