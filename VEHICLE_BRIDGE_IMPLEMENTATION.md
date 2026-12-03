# Ioniq6-AG Vehicle Bridge — Implementation Boundary

Date: 2026-12-03
Status: DESIGN_READY / ACCOUNT_AND_DEPLOYMENT_INPUT_REQUIRED
Vehicle profile supplied by owner: Ioniq 6, CEEV.KOR.S5W_M.V039.001.260902.
Security default: READ_ONLY.

## 1. Verified official integration path

Primary provider: Hyundai Developers Korea (https://developers.hyundai.com/).

Official documentation establishes:
- A developer must register a project in the service console and receive a project Client ID and Client Secret.
- The owner must activate a vehicle in the project's "내 차량 등록" area. The vehicle must be associated with the user's own Connected Car Service / Bluelink contract.
- The user completes Hyundai account OAuth login and explicitly selects/authorizes the vehicle.
- The service obtains an authorization code, exchanges it for access/refresh tokens, completes third-party personal-data consent, retrieves the car list/carId, then calls data APIs.
- The developer console supports Redirect URL and Callback URL configuration.
- Tokens and Client Secret must remain server-side and must never be committed to GitHub, issues, logs, or ChatGPT messages.
- Developer API usage is currently described as free during development; daily project call limits apply. Commercial deployment requires review and approval.

Official sources:
- API workflow: https://developers.hyundai.com/web/v1/hyundai/guide_api
- Console/project/vehicle activation: https://developers.hyundai.com/web/v1/hyundai/guide_console
- FAQ and limits: https://developers.hyundai.com/web/v1/hyundai/faqs
- Data API catalogue: https://developers.hyundai.com/web/v1/hyundai/data_api
- Vehicle list spec: https://developers.hyundai.com/web/v1/hyundai/specification/data/carprofile_carlist

## 2. Critical capability boundary

The public Hyundai Developers catalogue describes account, vehicle profile, trip/driving, odometer/range, vehicle status/location and driving-habit data APIs. The public docs reviewed do not establish a general-purpose remote command API for door locks, climate, charging controls, windows, or arbitrary head-unit/CAN operations.

Therefore:
- Phase 1 is read-only vehicle data synchronization.
- Do not infer remote-control capability from an error code named "Unavailable remote control".
- Do not call undocumented Bluelink endpoints or reverse-engineered endpoints.
- Head-unit / NEMESIS / HMG-API access is a separate local diagnostic channel, not provided by Hyundai Developers data API.

## 3. Architecture

Hyundai OAuth -> private backend adapter -> normalized read-only vehicle snapshot -> authenticated MCP tool endpoint -> ChatGPT.

Backend responsibilities:
- OAuth callback and authorization-code exchange.
- Encrypted token storage, refresh, revocation and deletion.
- Per-owner vehicle allowlist; store provider carId encrypted.
- Poll only approved read endpoints within project rate limits.
- Normalize values with source timestamp, unit, freshness and provider message ID.
- Redact personal identifiers and exact vehicle location by default.
- Append immutable access/audit events.
- Expose narrowly scoped MCP read tools such as get_vehicle_summary, get_ev_status, get_odometer_range, get_warning_status and get_last_update.
- No arbitrary HTTP proxy, shell, CAN write, head-unit write, or generic command tool.

ChatGPT connection:
- The backend must be exposed through an authenticated MCP-compatible connector or an explicitly supported ChatGPT app integration.
- A GitHub repository or Actions workflow alone cannot create a live connection into an open ChatGPT conversation.
- GitHub is used for versioned source, tests and non-secret audit documents only.

## 4. Data minimization and safety

- Default fields: EV battery/charging state, range, odometer, warning indicators and freshness timestamp, only where the approved Hyundai API exposes them.
- Exact location, trip history and personal profile data are disabled unless separately requested and consented.
- No credential/token values in GitHub.
- No vehicle control commands in Phase 1.
- Stale or unavailable data must be labelled stale/unknown, never silently treated as current.
- API failures retain provider error code, timestamp and correlation/message ID without logging Authorization headers.
- User can revoke Hyundai consent; backend must delete stored tokens and stop polling.

## 5. Implementation gates

G0 — Owner creates Hyundai Developers account and project; obtains Client ID/Secret privately.
G1 — Owner activates the actual vehicle in the project console and completes Hyundai OAuth + data-sharing consent.
G2 — Backend deployment target and HTTPS Redirect/Callback URLs configured.
G3 — OAuth exchange, token refresh/revocation and encrypted storage tested with secrets outside Git.
G4 — Read-only endpoints tested against the actual vehicle; unsupported fields marked unavailable.
G5 — MCP endpoint authenticated and connected through a supported ChatGPT app/connector.
G6 — End-to-end read test: ChatGPT request -> MCP -> Hyundai API -> normalized response -> ChatGPT, with audit receipt.

No gate may be marked complete without an execution receipt and redacted evidence.

## 6. Required owner-side inputs (never send secrets here)

- Hyundai Developers account/project created: yes/no.
- Vehicle activated in project console: yes/no.
- OAuth/data-sharing consent completed: yes/no.
- A private deployment target selected (user-controlled server/cloud): yes/no.

Client Secret, access token, refresh token, Hyundai password, authorization code and exact carId must be entered only into the private backend's secure secret/configuration interface, never into this repository or chat.

## 7. Current status

Web research confirms the official read-data integration and the owner-consent flow. The repository can hold the adapter source and tests, but no live vehicle data has been retrieved because no Hyundai project, vehicle authorization, credentials, or deployed backend is available in this session. No vehicle command has been sent.
