# Ioniq6-AG Vehicle Bridge — Verified Integration Plan

Date: 2026-12-03
Vehicle profile supplied by owner: Ioniq 6, CEEV.KOR.S5W_M.V039.001.260902.
Current operating target: owner-controlled read-only access first.
Status: OFFICIAL API PATH VERIFIED; LIVE CONNECTION BLOCKED BY OWNER SETUP + CHATGPT PLAN/DEPLOYMENT.

## 1. Primary official data source

Hyundai Developers Korea: https://developers.hyundai.com/

Official flow:
1. Register using Hyundai integrated account.
2. Create a development project in Service Console; obtain Client ID and Client Secret.
3. Configure account API Redirect URL and data API Redirect URL; configure data API Callback URL.
4. In "내 차량 등록", activate a vehicle associated with the owner's own Bluelink/Connected Car Service contract.
5. Start Hyundai OAuth login; user selects and authorizes the vehicle.
6. Obtain access token.
7. Complete separate third-party personal-data provision consent.
8. Call car-list API to obtain provider carId.
9. Call only APIs enabled for the project and the selected vehicle.

Console guide says real owner vehicle data can be queried in a development project after this linking/consent process. Shared/borrowed vehicles may not appear in the selectable list.

## 2. Verified data capabilities — Korea

Hyundai's Korean data API catalogue describes:
- Vehicle specification/profile
- Driving/trip data
- Odometer and driving-distance-to-empty
- Vehicle status, including last parking location
- Driving habit/safety score

The odometer endpoint is documented as GET /api/v1/car/status/{carId}/odometer and is updated based on ignition-off time. The range example uses /dte. Some API items are marked as under development; availability must be checked in the project's API management screen and by actual response.

Do not claim that every EV battery/charging field is available in the Korean project until the API catalogue, project permissions and actual Ioniq 6 response confirm it.

Official docs:
- API flow: https://developers.hyundai.com/web/v1/hyundai/guide_api
- Console and vehicle activation: https://developers.hyundai.com/web/v1/hyundai/guide_console
- Data API catalogue: https://developers.hyundai.com/web/v1/hyundai/data_api
- Odometer specification: https://developers.hyundai.com/web/v1/hyundai/specification/data/status_odometer
- FAQ / limits: https://developers.hyundai.com/web/v1/hyundai/faqs
- Commercialization: https://developers.hyundai.com/web/v1/hyundai/guide_launch

## 3. Critical control boundary

The Korean public catalogue reviewed documents vehicle-data retrieval. It does not establish a generally available owner-facing API for issuing remote commands (lock/unlock, climate, charge settings, windows, etc.) or arbitrary head-unit/CAN commands.

Error 5031 "Unavailable remote control" in the odometer API error table is an error description, not evidence that a remote-control API is publicly available.

Therefore:
- Phase 1 is read-only.
- No undocumented Bluelink endpoints, reverse-engineered API, credential replay, CAN writes, head-unit writes or firmware flashing.
- HMG-API/NEMESIS is a separate local head-unit diagnostic/install path, not an extension of Hyundai Developers data API.
- A future control feature requires an official documented endpoint, project permission, user consent, and separate safety review.

## 4. ChatGPT connection — plan and client constraints

OpenAI Help Center current documentation (last modified 14 hours before research) states:
- Custom remote MCP server connections are available on ChatGPT Business and Enterprise/Edu web workspaces.
- Pro can connect custom MCP servers with read/fetch access only, not full write capability.
- The custom MCP server setup is web-only, not available in the mobile app.
- Free is not listed as eligible for custom MCP server connections.
- OAuth providers should issue refresh tokens (e.g. offline_access) if persistent authorization is needed.
- ChatGPT connects to remote MCP servers; local-only servers require a supported secure tunnel.
- Tool definitions may be a fixed snapshot until refreshed by an authorized workspace admin.

Official docs:
- https://help.openai.com/ko-kr/articles/12584461-connecting-custom-mcp-servers-in-chatgpt
- https://developers.openai.com/plugins/build/auth

Consequence for this project: the user's current Free plan cannot be assumed to support a direct custom MCP connector. Do not represent a repository issue or GitHub Actions as a live ChatGPT connection. A direct ChatGPT custom MCP connection requires an eligible plan/workspace and web setup. An alternative is a user-operated dashboard or secure bridge that the user opens separately; ChatGPT can analyze user-provided exports, but this is not live bidirectional access.

## 5. Secure architecture

Hyundai OAuth -> private HTTPS backend -> encrypted token store -> narrow read-only adapter -> authenticated remote MCP server (only if eligible ChatGPT plan) -> ChatGPT.

Backend requirements:
- HTTPS only; OAuth state and PKCE where supported by provider spec.
- Client Secret/access token/refresh token encrypted at rest; never in GitHub, logs, issues, or chat.
- Per-owner vehicle allowlist; encrypt carId.
- No generic URL proxy, shell, arbitrary API passthrough, CAN write or head-unit write.
- Strict allowlist of Hyundai documented GET endpoints.
- Rate limit per official project quota; no aggressive polling.
- Normalize units, timestamp, provider msgId, data freshness.
- Mark unavailable/stale fields explicitly.
- Redact exact location and trip history by default.
- Audit every access and consent state change.
- Callback handler processes consent withdrawal, vehicle deletion, service cancellation; immediately stop polling and delete provider data/tokens as required.
- Token revocation/deletion workflow and owner disconnect control.
- Never expose secrets to ChatGPT tool arguments or issue comments.

## 6. Owner and deployment gates

G0 — Owner creates Hyundai Developers account and development project.
G1 — Owner privately configures Redirect/Callback URLs and activates own Ioniq 6 in project console.
G2 — Owner completes Hyundai OAuth and separate data-sharing consent.
G3 — Owner chooses/authorizes a private HTTPS deployment target. Client Secret is entered directly into that provider's secret manager, not chat.
G4 — Implement and test documented OAuth, token refresh, callback, revoke and delete flows.
G5 — Test allowed GET endpoints against actual carId; verify data freshness and error handling.
G6 — Deploy read-only adapter and security tests.
G7 — If ChatGPT plan/workspace is eligible, configure remote MCP via ChatGPT web and complete OAuth; otherwise use separate owner-operated dashboard/export workflow.
G8 — End-to-end evidence receipt: request ID, API endpoint name, timestamp, redacted response fields, freshness, audit record. No tokens or exact location in receipt.

No gate is complete without evidence. The assistant cannot create Hyundai account, accept legal consent, access the user's Bluelink account, or deploy infrastructure in the user's name without the owner's action and a configured deployment target.

## 7. Cost and commercial limits

Hyundai FAQ says API use is currently free during development, subject to project-level daily call limits. Commercialization requires application/review; fees may be discussed and are not guaranteed free. No paid hosting/API service may be provisioned without explicit owner approval.

## 8. Current evidence status

Confirmed by official public documentation:
- Korean Hyundai Developers project and OAuth flow.
- Owner vehicle activation and separate third-party data consent.
- Documented vehicle-data APIs including odometer/range and vehicle status categories.
- Development quota and commercial review boundary.
- ChatGPT custom MCP plan and web-client restrictions.

Not yet performed:
- No Hyundai Developers project created or inspected.
- No Ioniq 6 activated in a project.
- No owner OAuth or data consent.
- No API call to this vehicle; no carId or live data received.
- No backend deployed; no MCP endpoint deployed or connected.
- No vehicle command sent.

This is a verified implementation specification, not a claim that the car is already connected.
