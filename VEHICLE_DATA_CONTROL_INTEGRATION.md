# Ioniq 6 Owner-Controlled Vehicle Data and Command Integration

Status date: 2026-12-03  
Vehicle: Korean-market Hyundai Ioniq 6; owner-supplied software string: CEEV.KOR.S5W_M.V039.001.260902.  
Head-unit mod state: owner stated NEMESIS and HMG-API are not installed.  
Status: design and authorization checklist only. No live vehicle connection, credential, vehicle data or command has been accessed or executed.

## 1. Objective

Use the owner's actual Ioniq 6 as a consented data source for AUREN and ChatGPT:
1. Collect owner-authorized connected-car data.
2. Preserve source, timestamp, unit, freshness and errors.
3. Analyze driving, charging, range, maintenance and operating cost.
4. Present recommendations to the owner.
5. Keep physical vehicle commands outside autonomous analysis. Any future command path requires an officially documented Hyundai interface, explicit owner confirmation, vehicle-state checks, audit logging and fail-closed behavior.

## 2. Preferred route: Hyundai Developers official API

Official documentation:
- Overview: https://developers.hyundai.com/web/v1/hyundai/guide_developers
- OAuth, consent and API use: https://developers.hyundai.com/web/v1/hyundai/guide_api
- Data API catalogue: https://developers.hyundai.com/web/v1/hyundai/data_api
- Console and own-vehicle activation: https://developers.hyundai.com/web/v1/hyundai/guide_console
- FAQ: https://developers.hyundai.com/web/v1/hyundai/faqs
- Vehicle list endpoint: https://developers.hyundai.com/web/v1/hyundai/specification/data/carprofile_carlist
- Odometer endpoint: https://developers.hyundai.com/web/v1/hyundai/specification/data/status_odometer

The official console guide says an owner can activate their own vehicle in a development project. Sequence: link the Hyundai account, obtain an access token, complete third-party data-provision consent, retrieve the vehicle list/carId, then call permitted data APIs. The FAQ says the development project can access the owner's real vehicle data; development calls have a project-level daily limit and are currently free, while commercialization is subject to review and possible fees.

The published data catalogue describes vehicle specification, trip/driving, odometer/range, current vehicle status and driving-habit/safety-score data. Some APIs are explicitly marked as still under development. Exact availability for this Ioniq 6 must be tested after project authorization.

## 3. Important limitation: data API is not a proven remote-control API

The public Hyundai Developers catalogue and guide located in this audit document data retrieval and consent. They do not establish a supported developer endpoint for remote climate, door locks, windows or charging commands.

Hyundai's consumer Bluelink documentation confirms that the official app offers vehicle remote functions, including climate and EV charging start/cancel, subject to model, service and vehicle-state limits. That is evidence of consumer-app capability, not evidence that the same commands are exposed to third-party developers.

Therefore:
- Data collection through Hyundai Developers: proceed after owner authorization.
- Remote controls: use the official Bluelink/myHyundai app for now.
- Do not call undocumented/private endpoints, imitate app traffic, scrape credentials or use reverse-engineered tokens.
- Do not claim ChatGPT can execute a vehicle command until Hyundai provides a documented authorized command API and a separately approved bridge.

## 4. Head-unit modification decision

Do not install NEMESIS or HMG-API as a prerequisite for the cloud data path.

Current upstream evidence:
- HMG-API is separating from NEMESIS after documented real-head-unit boot failures when both managed app_process.
- Korean Ioniq 6 KOR 260902 map remains 335/393 mapped by HMG-API's mapper, not checked on a physical car.
- The installer stock list recognizes KMC/ECOHMC KOR 260902 binary variants but explicitly leaves HMC/ECOKMC KOR 260902 unchecked. The supplied firmware string alone does not identify the exact internal image or prove the stock binary hash.
- HMG-API 2.0 work and safety PRs are not a substitute for a released, exact-vehicle, on-car-validated package.

Decision: no head-unit modification until exact model/build/binary compatibility, independent recovery and physical-car validation are available. The official cloud API path bypasses this uncertainty.

## 5. Target architecture

Ioniq 6 / Bluelink cloud
→ Hyundai Developers authorized OAuth + owner consent
→ Private vehicle-data connector (owner-controlled)
→ Allowlisted GET requests only
→ Normalizer + append-only evidence log
→ AUREN / IVS-0R validation and analysis
→ Owner dashboard / export
→ ChatGPT read-only context through an eligible, explicitly configured connector or user-provided export

Command path (disabled):
Owner request → command proposal → explicit confirmation
→ documented Hyundai command API → result verification → audit log

The first connector must be read-only. It must not expose a generic HTTP proxy or arbitrary URL fetch tool. Use a narrow allowlist of exact Hyundai endpoints and only the minimum response fields required.

## 6. Data contract

Every observation must carry:
- source: Hyundai Developers endpoint identifier
- vehicle_alias: local alias, never VIN
- observed_at: provider timestamp, if supplied
- retrieved_at: connector retrieval timestamp
- value and unit
- freshness: fresh / stale / unknown
- status: ok / no_data / unauthorized / unsupported / timeout / parse_error
- raw_response_hash: hash of original response; do not store unnecessary personal data
- consent_scope: locally recorded scope and consent version

Do not treat the odometer as real-time: the official odometer specification says it updates at ignition-off. Never silently reuse stale values as current values.

## 7. Security and privacy controls

- Never send Hyundai password, OTP, Client Secret, authorization code, access token, refresh token, VIN or carId in ChatGPT messages or public GitHub.
- Store secrets only in a private secret manager or encrypted local store, never in Git.
- OAuth state must be random, single-use and validated; redirect URI must exactly match the registered URI.
- Use TLS, least privilege, token rotation/revocation, rate limits and structured redacted logs.
- Do not store trip routes by default. Route history can reveal home, work and family routines; enable only if explicitly required.
- Provide a disconnect/revoke and data deletion procedure.
- No automatic commands, no unattended unlock, no moving-vehicle actuation.

## 8. Phased execution gates

### Gate A — Owner setup
Owner creates a Hyundai Developers account and development project, activates their own connected vehicle in the console, and confirms available API permissions. The owner performs Hyundai login and consent directly on Hyundai's official site. Credentials stay private.

### Gate B — Read-only proof
Retrieve the authorized vehicle list and one low-risk endpoint (odometer or range). Confirm response schema, vehicle identity through the owner's own console, timestamp semantics, units, daily quota and error handling. Do not store VIN/carId in this public repository.

### Gate C — AUREN integration
Normalize approved fields, append observations to a local/private evidence store, run IVS-0R checks and produce a Korean report. Preserve raw-response hashes and negative results. Reject missing, stale, malformed or mismatched-vehicle data.

### Gate D — ChatGPT use
Until an eligible custom connector is configured, use an owner-controlled dashboard/export or a supported private integration. Do not claim a live two-way connection merely because an API exists.

### Gate E — Commands (blocked)
Only revisit if Hyundai confirms in writing or publishes an official developer command API for this project and vehicle. Each command needs explicit user confirmation, a command-specific allowlist, parked/vehicle-state checks, timeout, idempotency protection, result read-back and immutable audit entry. Start with non-driving convenience functions only. Driving, steering, braking, propulsion and safety-system commands are excluded.

## 9. Current completion state

| Item | State |
|---|---|
| Official Hyundai Developers data API discovered | VERIFIED from public documentation |
| Owner's own vehicle can be activated in a development project | VERIFIED as a platform capability; not yet activated for this project |
| Actual Ioniq 6 authorization / live data fetch | NOT RUN |
| AUREN connector implementation | NOT BUILT |
| ChatGPT live connector | NOT CONFIGURED |
| Publicly documented third-party remote-command API | NOT ESTABLISHED in this audit |
| Bluelink consumer remote climate/charging controls | VERIFIED as consumer-app capabilities, subject to vehicle/service conditions |
| NEMESIS/HMG-API installation | NOT INSTALLED per owner statement; no install performed |

## 10. Evidence and limitations

- Hyundai Developers API catalogue: https://developers.hyundai.com/web/v1/hyundai/data_api
- Hyundai Developers OAuth, vehicle consent and data-call guide: https://developers.hyundai.com/web/v1/hyundai/guide_api
- Hyundai Developers console / own-vehicle activation: https://developers.hyundai.com/web/v1/hyundai/guide_console
- Hyundai Developers FAQ, including own-car testing and project limits: https://developers.hyundai.com/web/v1/hyundai/faqs
- Odometer API and ignition-off update semantics: https://developers.hyundai.com/web/v1/hyundai/specification/data/status_odometer
- Hyundai Bluelink remote control overview: https://www.hyundai.com/kr/ko/digital-customer-support/app/myhyundai/bluelink/smart-control/remote-smart-control
- HMG-API/NEMESIS separation statement: https://github.com/Open-HMG/HMG-API/discussions/444
- HMG-API hook map catalogue: https://github.com/Open-HMG/HMG-API/blob/main/docs/hook-points.md
- HMG-API stock app_process list: https://github.com/Open-HMG/HMG-API/blob/main/install/common/stock.txt

This document is an implementation plan and evidence record, not proof of a live connection or command execution.


## 11. Owner onboarding — verified official steps (2026-12-03)

Registration:
1. If the owner already has a Hyundai integrated account used for Bluelink, use that account. Otherwise create the Hyundai integrated account first.
2. Open the official Hyundai Developers registration guide: https://developers.hyundai.com/web/v1/hyundai/guide_regist
3. Use the top menu "서비스 콘솔로 이동" (Go to Service Console), sign in with the Hyundai integrated-account email/password, and complete the separate Hyundai Developers membership application, terms and required contact information.
4. In Service Console, create a new development project. The console guide says a new development project receives the available API permissions by default and issues a project Client ID and Client Secret.
5. Configure the required account API Redirect URL and data API Redirect URL / Callback URL in project settings. Do not invent a URL; it must point to a real HTTPS callback owned and operated by the project.
6. In "내 차량 등록" (Register My Vehicle), activate the vehicle only if the logged-in Hyundai account is the CCS/Bluelink contract holder for that vehicle. Vehicle ownership alone is not sufficient. Accept the project-member data-sharing terms deliberately.
7. Follow the official OAuth and API guide: user login/vehicle access authorization -> Authorization Code -> token issuance -> third-party personal-data provision consent -> vehicle list/carId -> permitted data API request.
8. Start with one low-risk read-only endpoint such as driving range or odometer. Validate response, timestamps, units, vehicle match and quota before collecting more.

Official references:
- Registration: https://developers.hyundai.com/web/v1/hyundai/guide_regist
- Console and vehicle activation: https://developers.hyundai.com/web/v1/hyundai/guide_console
- OAuth and data API sequence: https://developers.hyundai.com/web/v1/hyundai/guide_api
- FAQ: https://developers.hyundai.com/web/v1/hyundai/faqs

Security: never paste Client Secret, Authorization Code, access/refresh tokens, VIN, carId, password or OTP into chat or public repository. If the project asks for redirect/callback URLs before a connector exists, stop at that screen and record the field labels only; do not enter a guessed URL. No API calls can be executed until a valid project, callback endpoint, consent and authorized tokens exist.

Important eligibility correction: "owner's vehicle" activation is limited to a vehicle for which the logged-in user is registered as the CCS (Bluelink) contract holder. This is not determined merely by vehicle title/ownership. If the Bluelink contract is registered to another household member, that contract holder's own Hyundai account must perform the activation and consent.


## 12. Owner console observation — vehicle discovered, activation pending (2026-12-03)

Owner supplied a screenshot/text from Hyundai Developers > My Vehicle Registration. The console lists one Hyundai Ioniq 6, CCS opening date 2023-11-24, and an inactive/disabled activation state. The VIN was visible in the supplied material and is intentionally not reproduced or stored in this repository.

Evidence interpretation:
- The vehicle appearing in this page is consistent with Hyundai's rule that only a vehicle for which the logged-in Hyundai account is the CCS/Bluelink contract holder is listed.
- Vehicle discovery is confirmed by owner-provided console evidence.
- Activation and project linking are NOT complete: status still reads disabled/deactivated.
- No OAuth account link, third-party data consent, carId retrieval or data API call has yet been performed.

Next owner action:
1. In the listed Ioniq 6 row, change the activation state from disabled/off to enabled/on.
2. Read the activation and project-member data sharing terms before accepting. Hyundai's console guide says this agreement is mandatory to start project-to-vehicle linking.
3. Confirm the activation dialog and wait for the row to show active/enabled.
4. Then follow the API guide: Hyundai integrated account linking, access token, separate third-party personal-data consent, vehicle list/carId, then read-only data endpoint.
5. Do not add other project members until the owner understands that the official privacy policy allows activated vehicle data and some connected-account personal data to be shared with members of the same Hyundai Developers project. Keep project membership restricted to the owner.

Official evidence:
- Console vehicle activation, project-member sharing consent and post-activation sequence: https://developers.hyundai.com/web/v1/hyundai/guide_console
- OAuth, personal-data third-party consent and data API sequence: https://developers.hyundai.com/web/v1/hyundai/guide_api
- Privacy policy and same-project member data sharing: https://developers.hyundai.com/web/v1/hyundai/privacy_policy

State after this observation: vehicle found = YES (owner-provided evidence); activation = NO; live data collection = NOT RUN.
