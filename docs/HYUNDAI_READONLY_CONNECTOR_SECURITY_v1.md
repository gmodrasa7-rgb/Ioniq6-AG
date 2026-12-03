# Hyundai Ioniq 6 Read-only Connector — IVS-0R Security Design v1

Status: DESIGN ONLY. No Hyundai project credentials, OAuth authorization, vehicle token, backend deployment, or live API call has been performed.

## 1. Verified upstream facts

- Hyundai Developers documents OAuth login, redirect URI, authorization code, access/refresh token issuance, token refresh/deletion, vehicle selection, per-vehicle access consent and data API use.
- The selected vehicle must be visible/authorized for the account. Shared vehicles may not appear.
- The console has separate account API and data API redirect URLs, plus a callback URL for revocation / vehicle deletion / third-party consent withdrawal.
- Hyundai's data API catalog lists vehicle specification, driving information, mileage, vehicle status and driving-habit data. Some APIs are still in development.
- The public documentation reviewed does not establish an API for arbitrary steering, braking, propulsion or gear commands.

Primary sources:
- https://developers.hyundai.com/web/v1/hyundai/guide_api
- https://developers.hyundai.com/web/v1/hyundai/guide_console
- https://developers.hyundai.com/web/v1/hyundai/data_api
- https://developers.hyundai.com/web/v1/hyundai/faqs

## 2. Trust boundaries

1. ChatGPT: receives only user-authorized, minimized, timestamped results; never receives client secret or refresh token.
2. Field Node PWA: public client; no client secret, access token, refresh token or direct OAuth token exchange.
3. Connector backend: confidential client; sole owner of OAuth code exchange, token refresh, token encryption and Hyundai API calls.
4. Hyundai Developers: authorization server and vehicle data provider.
5. Ioniq 6: data source; no direct vehicle bus writes or actuator commands in this connector.

## 3. OAuth flow

1. Backend creates a cryptographically random state value and binds it to a short-lived, one-time server session. Use secure, HttpOnly, SameSite cookies; verify exact state on callback.
2. Redirect browser to Hyundai's documented authorization endpoint with registered client_id, exact registered redirect_uri, response_type=code and state.
3. User signs into Hyundai account, selects the vehicle and grants the requested data-sharing consent.
4. Backend validates callback state and redirect route; exchanges authorization code server-side using the documented token endpoint and confidential client authentication.
5. Backend stores access/refresh tokens encrypted at rest using a managed secret/KMS facility. Never log codes, tokens, Authorization headers, VIN, carId or raw sensitive payloads.
6. Backend calls only API resources approved in the project's Hyundai Developers console. Use explicit per-user/per-vehicle consent records.
7. On refresh failure, permission loss, callback notification, vehicle deletion or consent withdrawal, disable reads and purge/revoke tokens according to Hyundai's documented process.
8. Use a separate registered data API redirect/callback as required by the Hyundai console.

PKCE: do not assume Hyundai supports it unless the current project documentation / console explicitly says so. State validation is mandatory regardless.

## 4. API allowlist and output contract

Initial allowlist: vehicle specification, mileage/range, vehicle status/last parked location, driving history and driving-habit score, but only where individually approved and available to the project.

Every returned value must include:
- provider = hyundai_developers
- resource name
- vehicle pseudonymous internal ID (never expose VIN in chat)
- observed_at_utc and fetched_at_utc
- source timestamp / provider freshness where available
- consent reference and scope
- response status and provider error code
- raw response hash; raw response retained only when necessary and consented

Never infer current location from stale last-parked location. Display age and mark stale data. Do not poll aggressively; respect documented quotas and provider errors.

## 5. Operational controls

- Connector disabled by default until a secure backend exists.
- No credentials in GitHub, PWA, browser localStorage, IndexedDB, issue comments, logs, chat or screenshots.
- No unofficial Bluelink endpoint scraping, token replay, app impersonation or reverse-engineered command injection.
- Read-only allowlist enforced server-side; no generic URL proxy.
- Rate limit per account and vehicle; bounded timeout; retry only safe reads with exponential backoff.
- Audit log records action, principal, purpose, consent, resource, time, result class and correlation ID, not secrets or full payload.
- User can disconnect; deletion and revocation must be verifiable.
- Data export is user-initiated. No third-party upload until separately authorized.

## 6. Physical action boundary

Bluelink convenience actions remain separate and use only supported official owner-facing mechanisms. The connector does not send vehicle commands.

RSPA remote forward/backward and remote parking remain smart-key / vehicle UI operations documented by Hyundai. GPT may prepare a checklist and interpret a user report; it must not automate key presses, RF relay, remote-control replay or unattended movement.

## 7. Deployment decision

No genuinely free, secure, persistent backend with secret management has been verified for this project. Therefore do not deploy OAuth token handling in the PWA or GitHub Actions. The connector stays DISABLED / NOT_RUN until a suitable backend, Hyundai project approval, registered redirect URLs, user consent and security review are available.

## 8. IVS-0R gates

- G1 source docs and project permissions: source verified; actual user project permissions NOT_RUN.
- G2 OAuth callback/state/session security: design only; implementation NOT_RUN.
- G3 token custody/encryption/rotation/revocation: design only; implementation NOT_RUN.
- G4 read-only resource allowlist: design only; live endpoint behavior NOT_RUN.
- G5 data freshness, privacy and audit: schema design only; runtime NOT_RUN.
- G6 independent security review and recovery test: NOT_RUN.

Promotion rule: no live vehicle data claim until a user-authorized request succeeds, response metadata is captured, token material is excluded from logs, revocation is tested, and an independent review passes.


## 9. Implemented bootstrap (not deployed)
A Cloudflare Worker bootstrap now exists under `worker/`:
- OAuth state is random, hashed in D1, bound to Secure/HttpOnly/SameSite=Lax cookie, expires after 10 minutes and is consumed once.
- Authorization code exchange is server-side.
- Access/refresh token bundle is AES-256-GCM encrypted before D1 storage.
- Owner status/disconnect routes require an expiring hashed owner session; disconnect is same-origin and explicitly reports that provider consent is not revoked.
- No vehicle data read endpoint, token refresh route, Bluelink action route or actuator route is enabled.
- Cloudflare Worker Secrets hold client credentials and encryption key. No secrets are committed.
- Deployment, D1 creation, Hyundai console registration, account authorization and live tests are NOT_RUN.


## 10. Hyundai data API prerequisites confirmed from official guide
- Account OAuth is only the first stage. Hyundai's guide requires a separate third-party personal-data sharing consent step before data API responses are enabled.
- The developer console distinguishes Account API Redirect URL from Data API Redirect URL and a Data API Callback URL. The current Worker implements only the Account API OAuth callback; it does not yet implement the data-consent redirect/callback.
- After data consent, the official guide says to call the vehicle list API and use the returned `carId` for vehicle-data requests.
- Official Hyundai guide example uses `GET https://dev.kr-ccapi.hyundai.com/api/v1/car/profile/carlist` and `GET https://dev.kr-ccapi.hyundai.com/api/v1/car/status/{carId}/dte`.
- Official Hyundai specification lists odometer at `GET https://dev.kr-ccapi.hyundai.com/api/v1/car/status/{carId}/odometer`; odometer and DTE are updated based on vehicle ignition-off and must not be represented as live real-time values.
- Location APIs are excluded from the first data scope. Hyundai's commercial guide states that use of vehicle location data requires location-based service operator status and related legal duties. Do not request or store vehicle location data until legal eligibility and consent are independently verified.
- Do not ingest raw Hyundai personal/vehicle data into AUREN's persistent knowledge base until retention, purpose limitation, deletion and consent terms are confirmed for the actual development project. Until then, store only minimum operational metadata and non-reversible integrity evidence where permitted.

Sources:
- https://developers.hyundai.com/web/v1/hyundai/guide_api
- https://developers.hyundai.com/web/v1/hyundai/guide_console
- https://developers.hyundai.com/web/v1/hyundai/specification/data/carprofile_carlist
- https://developers.hyundai.com/web/v1/hyundai/specification/data/status_odometer
- https://developers.hyundai.com/web/v1/hyundai/guide_launch
- https://developers.hyundai.com/web/v1/hyundai/terms_of_use
