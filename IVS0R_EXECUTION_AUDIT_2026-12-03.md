# IVS-0R Execution Audit — I6 Physical Agent
Date: 2026-12-03
Target: `I6_PHYSICAL_AGENT_SMARTPHONE_ONLY_v1.md`, `field-node/*`
Repository: `gmodrasa7-rgb/Ioniq6-AG`
Branch: `feature/hyundai-oauth-readonly-bridge-20261203`

## 0. Audit result

Decision: **MODIFY / HOLD runtime claims**.

This audit applies the AUREN evidence discipline: recover canonical state; distinguish observation, source-backed fact, inference and unknown; independently test failure paths; preserve negative results; do not promote an untested design to a working system.

The AUREN-9 default-branch README currently describes schema v3 and explicitly lists hosted synchronization, scheduled discovery, automatic GPT/NLI verification, MCP integration and autonomous claim promotion as unimplemented. A separate AUREN branch `feature/web-research-reliability-v1-20261203` has a README describing schema v7 and additional research-ledger/cache/evaluation features. These are branch-specific states, not proof that the default branch or a live synchronized database has those capabilities. Do not conflate them.

## 1. Recovered baseline

The I6 specification states:
- Vehicle: Korean 2023 Ioniq 6; reported HU software `CEEV.KOR.S5W_M.V039.001.260902`.
- Available physical node: one Galaxy S20 Ultra.
- Comma 4 and Chestnut are not owned and are optional future adapters.
- No vehicle-side code, CAN, ECU, head-unit or firmware changes are part of v1.
- PWA source exists under `field-node/`; deployment and real-device tests are explicitly unverified.

The PWA source currently uses IndexedDB for event/media blobs, localStorage for the current mission, user-triggered geolocation, file-picker media selection, MediaRecorder audio, JSON manifest export, and a service-worker shell cache.

## 2. Independent code inspection — defects and limits

### Confirmed from source
1. The media picker accepted both camera capture and existing gallery files, but the event source was hard-coded as `phone_camera`. This overstated provenance.
2. JSON export excluded media blobs. The user had to download each media file separately; the JSON manifest alone was not a complete evidence backup.
3. Records did not contain a content-integrity digest.
4. The app had no Hyundai OAuth, vehicle connector, GPT API, cloud backup, Comma connector or Chestnut connector.
5. The current mission is stored in localStorage; observations are stored in IndexedDB. There is no atomic transaction spanning mission metadata and event creation.
6. No schema migration or explicit export/import round-trip implementation was present in the inspected app.js.
7. A fallback event ID uses timestamp plus Math.random when crypto.randomUUID is unavailable. This is a collision-resistance limitation, not a demonstrated exploit.
8. The app does not implement a durable synchronization queue or retry/ack protocol. The service worker caches the app shell only.

### Corrective patch committed
Commit: `36cc1de5e06b5de1a2bde8be886ca6ba302c305f`
File: `field-node/app.js`
- Add SHA-256 digest for media blobs where Web Crypto is available.
- Include `integrity_sha256` in the exported manifest and UI.
- Rename media provenance to `phone_media_picker`, avoiding false assertion that every selected file was freshly captured by camera.
- Version exported manifest as `i6-field-node.v1.1`.
- If digest calculation is unavailable or fails, store null rather than inventing a digest.

This is a source-level change only. It is not a successful runtime test.

## 3. Evidence and external constraints

### Hyundai Developers
Official Hyundai guidance requires project registration, configured redirect URLs, Hyundai account authorization, vehicle selection/activation, access token acquisition and separate third-party data-sharing consent before data API access. The console says real-car development access is limited to a vehicle for which the user is the CCS/Bluelink contract holder and which is activated in the project. API availability and rate limits vary by project and endpoint. Therefore:
- No client secret or refresh token may be embedded in browser JavaScript, PWA source, GitHub or a prompt.
- No direct vehicle API call is claimed.
- A server-side token broker is required for a production-grade integration; if a genuinely free and secure backend is unavailable, leave the connector disabled and use user-mediated official exports/observations.

Primary references:
- https://developers.hyundai.com/web/v1/hyundai/guide_api
- https://developers.hyundai.com/web/v1/hyundai/guide_console
- https://developers.hyundai.com/web/v1/hyundai/data_api
- https://developers.hyundai.com/web/v1/hyundai/faqs

### Android
Android foreground service and while-in-use permission restrictions mean continuous background camera/microphone/location capture cannot be promised by a browser PWA. Keep capture user-initiated and foreground-first. A native Android service would require explicit foreground-service types and runtime permissions appropriate to the exact OS version.

Primary references:
- https://developer.android.com/develop/background-work/services/fgs/restrictions-bg-start
- https://developer.android.com/about/versions/14/changes/fgs-types-required

### Offline storage
IndexedDB is an appropriate browser store for structured records and binary media, but local browser storage is not a durable backup. Export integrity, storage quota handling, backup restore and device-loss recovery must be tested. Service-worker caching alone does not provide evidence backup.

Reference:
- https://learn.microsoft.com/en-us/microsoft-edge/progressive-web-apps/how-to/offline

## 4. Revised evidence protocol

Each observation must preserve:
- immutable event ID;
- UTC capture timestamp;
- mission ID;
- source and payload type;
- exact media provenance (camera capture vs file picker vs audio recorder);
- location and accuracy, or explicit unavailable state;
- media byte length and SHA-256 when supported;
- consent and sharing scope;
- integrity verification state;
- export/import lineage.

Never infer a camera capture from a file-picker event. Never infer vehicle telemetry from a phone sensor. Never infer live vehicle location from last-parked-location data. Never treat GPT descriptions as direct observations.

## 5. Acceptance tests — not yet run on the phone

| Test | Procedure | Pass condition |
|---|---|---|
| IVS-P01 | Airplane mode; create mission, note, photo | records persist after reload |
| IVS-P02 | Deny GPS permission | event remains valid with location null and explicit failure |
| IVS-P03 | Compare media SHA-256 before/after download | exact digest match |
| IVS-P04 | Choose gallery image | source is phone_media_picker, not phone_camera |
| IVS-P05 | Record and stop audio | blob saved; digest present when Web Crypto works |
| IVS-P06 | Kill browser / reopen | committed records recover; interrupted capture is not marked complete |
| IVS-P07 | Fill or simulate storage failure | prior records remain; new write failure is visible |
| IVS-P08 | Export manifest and all media | manifest references every media event and digest; files match |
| IVS-P09 | Remove location permission after first use | no fabricated coordinates; error is explicit |
| IVS-P10 | Attempt any vehicle actuation path | no such path exists in v1 |
| IVS-P11 | Search source bundle for OAuth secrets | no credentials present |
| IVS-P12 | Inspect network requests | no media/vehicle data leaves device without an explicit sharing action |

## 6. Current status

- [x] Recover I6 design spec and actual PWA source from GitHub.
- [x] Inspect current app.js, index.html and README.
- [x] Identify provenance and integrity gaps.
- [x] Commit source-level remediation.
- [ ] Fetch-back verify corrective commit and blob SHA.
- [ ] Run JavaScript syntax and static security checks in CI.
- [ ] Deploy GitHub Pages.
- [ ] Execute IVS-P01–P12 on Galaxy S20 Ultra.
- [ ] Verify exact phone SKU / Android / One UI / security patch / battery state.
- [ ] Verify Hyundai Developers project permissions and exact Ioniq 6 endpoint coverage.
- [ ] Implement secure OAuth broker only after the permission and cost/security design is established.

## 7. Decision ledger

| ID | Decision | Rationale |
|---|---|---|
| IVS-D01 | KEEP smartphone-first design | available hardware; no extra purchase required |
| IVS-D02 | MODIFY media provenance | prior label could misrepresent gallery media as camera capture |
| IVS-D03 | MODIFY evidence integrity | add SHA-256 for selected media when browser crypto is available |
| IVS-D04 | HOLD Hyundai integration | OAuth and consent not yet configured; no secrets in client |
| IVS-D05 | HOLD GPT automation | no safe authenticated bidirectional channel exists in current PWA |
| IVS-D06 | HOLD Comma/Chestnut adapters | hardware absent; design interfaces only |
| IVS-D07 | REJECT GPT vehicle actuation | outside safe v1 boundary; no steering/braking/propulsion commands |

## 8. Explicit unknowns and negative results
- No Galaxy S20 Ultra runtime test has been performed.
- No GitHub Pages deployment has been confirmed.
- No Hyundai OAuth/token/API call has been executed.
- No actual vehicle telemetry has been received.
- No physical action has been executed by GPT.
- No Comma 4 or Chestnut hardware is available.
- SHA-256 support depends on a secure browser context with Web Crypto; a null digest must remain visibly unverified.
- JSON manifest export still does not package media blobs into one archive; media must be downloaded separately. This is a known limitation retained rather than misrepresented as solved.

## 9. Reproduction / verification commands
After cloning the exact branch:
```bash
node --check field-node/app.js
python -m unittest discover -s tests -v
```
Then deploy to HTTPS and execute IVS-P01–P12 on the physical phone. Preserve screenshots, browser console output, exported manifest, media files and digest comparisons as test artifacts.

---
This audit is not a certification of the vehicle, phone, PWA or Hyundai API. It is a source-grounded review and corrective record. Only checked boxes above represent completed work.


## 10. Follow-up CI verification (2026-12-03)

A GitHub Actions workflow and static invariant test were added:
- `.github/workflows/i6-field-node-ivs.yml`
- `tests/i6-field-node-static.test.cjs`

Commits:
- Static test: `ed938cbd056e2d89eb02df2e66912a48b571b5ea`
- Workflow: `c3601a3559d64697b6b11a441310df900643ba9a`

Observed workflow run: `47045508790`.
Observed job `static`: checkout, Node setup, `node --check field-node/app.js`, and `node tests/i6-field-node-static.test.cjs` all reported `completed / success`. At the time of this audit update, the workflow's final post-job cleanup was still `in_progress`; do not state the entire workflow run has reached a terminal success conclusion until GitHub reports it.

This establishes source-level syntax and static-invariant checks in GitHub Actions. It does not establish browser runtime behavior, PWA installation, storage durability, media capture, GPS accuracy, Hyundai API access, or vehicle integration.


## 11. Vehicle intervention and control capability audit (2026-12-03)

### Decision
GPT is **not a direct vehicle controller** in the current setup. It can act as a mission planner and data analyst. Actual vehicle actuation must remain inside Hyundai's approved vehicle systems and explicit human-operated controls.

### Evidence-backed capability tiers

| Tier | Capability | Status / boundary |
|---|---|---|
| V0 | Plan missions, explain routes, create checklists, analyze user-supplied data | Available through ChatGPT interaction |
| V1 | Collect phone camera/photo/audio/GPS observations | PWA source exists; physical Galaxy test NOT_RUN |
| V2 | Read vehicle status/location/charging data | Hyundai Developer data APIs require OAuth, vehicle access and third-party data consent; exact Korean vehicle endpoint coverage NOT_RUN |
| V3 | Use official Bluelink remote convenience functions | Only the functions exposed by the owner's Korean Bluelink account/app and supported vehicle; no ChatGPT direct action bridge currently |
| V4 | Remote parking / remote forward-back movement | Vehicle's own RSPS feature can actuate steering/speed/gear/braking under documented preconditions, key proximity and continuous button hold. GPT must not synthesize or replay these commands; no supported GPT/API interface established |
| V5 | Comma/openpilot lateral/longitudinal actuation | Not established for this vehicle by current official compatibility table: 2023–24 Ioniq 6 HDA II row reports ACC "Stock", unlike rows marked "openpilot". Treat as stock-ACC-dependent/limited integration, not proven openpilot takeover. |
| V6 | GPT direct steering, throttle, brake, gear, unattended autonomous movement | NOT_SUPPORTED / REJECTED for this project |

### Critical corrections
1. The current official comma supported-cars table labels 2023–24 Ioniq 6 with HDA II as ACC "Stock" and specifies Hyundai P connector. The previous shorthand that this meant full openpilot control was too strong. The row must not be interpreted as proven openpilot longitudinal control. Re-check current CARS table and exact branch/firmware before any hardware purchase.
2. Hyundai's Korean Ioniq 6 catalogue lists remote drive/reverse and remote parking types, but says equipment depends on trim/package: Exclusive requires the parking-assist package; E-Value+ and E-Lite are excluded; Prestige includes it as standard. Actual vehicle trim/package must be verified.
3. The owner's manual for RSPS remote operation documents:
   - smart key within about 4 m;
   - continuous press of forward/backward key buttons;
   - release pauses vehicle;
   - passenger cabin must be empty;
   - obstacle detection, doors, key distance and other conditions pause/cancel;
   - maximum 7 m per button press and 14 m total under the described remote operation procedure;
   - vehicle automatically stops, selects P and engages EPB on cancellation.
4. Hyundai Developer data API requires account linking, access permission and third-party data-sharing consent. The reviewed official material establishes data access; it does not establish an authorized API for arbitrary steering, propulsion or brake commands.
5. HMG-API/NEMESIS modifications are head-unit software customization, not an approved drive-by-wire control interface. HMG-API maintainers reported real head-unit boot failures from overlapping ownership of `/system/bin/app_process` between NEMESIS 1.17 and HMG-API. Do not use this stack as a path to vehicle actuation.

### Approved architecture
- GPT: plan, reason, summarize, propose next actions; never emit raw CAN/actuator commands.
- Galaxy S20 Ultra: user-started sensing and evidence capture; no unattended recording claim.
- Hyundai/Bluelink: official supported read/status and convenience actions only, mediated by the official app/account and user consent.
- Ioniq 6 RSPS: use only through Hyundai's documented smart-key / vehicle UI interaction, with human physically present, full visibility, clear surroundings, empty cabin and all manual conditions satisfied.
- Comma 4: future sensor/data node only until exact Ioniq 6 support and control mode are verified. Do not assume full lateral/longitudinal authority.
- Chestnut: future compute accelerator, not a vehicle control interface.

### Verification state
- Official Hyundai catalogue trim/package conditions: SOURCE_VERIFIED.
- Owner's manual RSPS operational constraints: SOURCE_VERIFIED from an English-market manual; exact Korean manual / local configuration remains to verify.
- Official comma Ioniq 6 HDA II compatibility row: SOURCE_VERIFIED; interpretation corrected to ACC Stock.
- Hyundai API actuation endpoint absence: NOT_PROVEN as universal absence; only no authorized actuation endpoint found in the reviewed documentation. Treat direct control as unsupported until Hyundai provides explicit official documentation.
- User's trim, RSPS equipment, Korean Bluelink service entitlement and actual vehicle API access: NOT_RUN / UNKNOWN.
- GPT direct vehicle control: NOT_AVAILABLE in current integration.


## 12. Owner confirmation and Ioniq 6 Korean manual alignment (2026-12-03)

User explicitly confirmed that the previously asked vehicle equipment / connected-service / remote-parking capabilities are all present ("다잇어"). Treat the vehicle as equipped for architecture planning; do not ask again for trim or package confirmation. This is user-provided configuration context, not independent physical inspection.

Official Korean Hyundai owner manual page for CE1 (2024 Ioniq 6 generation) documents remote forward/backward operation using the smart key:
- infotainment consent must be accepted and infotainment system operating normally;
- user exits with smart key and closes all doors/trunk;
- holding forward/backward button causes RSPS to control steering, gear and speed;
- releasing the button stops and pauses the function;
- remote operation completion selects P and engages EPB;
- all smart keys must be outside the vehicle; operation is within approximately 4 m;
- remote reverse aligns steering and then moves straight; remote forward behavior depends on whether vehicle is off/on and surrounding environment.
Source: https://ownersmanual.hyundai.com/full_webhelp/CE1/2024/ko_KR/idc25ea14ed1f.html

Hyundai Developers official API documentation identifies vehicle specification, driving, mileage, vehicle status and location APIs; account OAuth and third-party personal-data sharing consent are required. The official documented data API is not evidence of arbitrary actuator control.
Sources:
- https://developers.hyundai.com/web/v1/hyundai/data_api
- https://developers.hyundai.com/web/v1/hyundai/guide_api
- https://developers.hyundai.com/web/v1/hyundai/faqs

Bluelink owner-manual feature listing includes remote climate, remote door lock/unlock, parking location, destination transfer and vehicle condition. Actual command availability is app/account/vehicle entitlement-dependent.
Source: https://ownersmanual.hyundai.com/ivi/PREM_GEN5/AVNT/FE/KOR/English/bluelink002.html

### Updated execution plan
1. Treat all user-confirmed Ioniq 6 equipment as present for design; no repeat questions about trim/RSPA/Bluelink.
2. Build a read-only Hyundai vehicle data connector design with OAuth authorization-code flow, server-side token custody, consent state, scope allowlist, audit log, rate limit, stale-data timestamps and revocation.
3. Keep the connector disabled until an approved secure backend and project credentials exist; never store client secret/refresh token in PWA or GitHub.
4. Build a separate Bluelink action catalog for official app-mediated actions; no unofficial API scraping or token replay.
5. Add a supervised RSPA mission workflow: GPT creates a checklist and interprets user-provided observations; human physically inspects surroundings and operates the smart key; no automated key presses, relay, RF replay or unattended actuation.
6. Do not equate openpilot camera/vehicle data access with supported Ioniq 6 actuation. Official comma CARS table still marks Ioniq 6 HDA II 2023-24 as ACC "Stock".
7. Comma 4 and Chestnut remain absent; keep mock adapters only.


## 13. Galaxy S20 Ultra digital-key capability boundary (2026-12-03)

Official Hyundai/Genesis Digital Key 2 smartphone compatibility PDF lists Galaxy S20 Ultra SM-G988N as NFC-only, not NFC+UWB:
https://www.genesis.com/content/dam/genesis-p2/kr/assets/members/digital-services/genesis-digital-key/documents/Digital-key2-Compatible-Smartphone-List-EN_240131.pdf

Hyundai's 2023/2024 Ioniq 6 Korean manual describes RSPA remote forward/backward operation through the smart key:
https://ownersmanual.hyundai.com/full_webhelp/CE1/2024/ko_KR/idc25ea14ed1f.html

Later Hyundai manuals describe digital-key remote RSPA operation specifically for UWB-compatible vehicles and smartphones:
https://ownersmanual.hyundai.com/full_webhelp/NH2/2026/ko_KR/ida23e5f7bd1e.html

Decision:
- Galaxy S20 Ultra can be considered a candidate for NFC-touch Digital Key 2, subject to Korean vehicle trim/software and Hyundai registration eligibility.
- Do NOT assume S20 Ultra supports UWB proximity Digital Key functions or phone-based remote RSPA.
- Use the physical smart key for documented RSPA remote movement unless Hyundai explicitly confirms another supported path for this exact vehicle/device pair.
- S20 Ultra remains suitable as the camera/GPS/audio field node independently of Digital Key.


## 14. IVS-0R remediation pass — Field Node v1.2 and connector boundary (2026-12-03)

### Implemented source changes
- `field-node/app.js`: IndexedDB schema upgraded from v1 to v2; existing event store preserved; new missions store; migration of legacy active mission from localStorage; mission writes wait for transaction completion; stronger random ID generation; SHA-256 calculated once per media save; storage-quota failure is reported as failed rather than success; full backup/restore includes media as base64; restore validates schema, record shapes, media byte cap, SHA-256, storage estimate and uses one atomic read-write transaction across event/mission stores.
- `field-node/index.html`: explicit full-backup and restore controls; warns that archive is local and bounded.
- Provenance preserved: photo picker records remain `phone_media_picker`, not a false `phone_camera_direct`.
- Limits: maximum 100 MiB combined media per backup/restore; JSON expansion means archive size cap is 150 MiB. Large archives should be split. Restore merges by IDs and overwrites same-ID records. This is not encrypted backup; user must store exported archive securely.
- Media digest absence remains INDETERMINATE. Hash mismatch aborts restore before database transaction. Browser/device runtime and S20 Ultra restore test remain NOT_RUN.

### New design documents
- `docs/HYUNDAI_READONLY_CONNECTOR_SECURITY_v1.md`: OAuth state/session, backend-only client secret and tokens, encrypted token custody, allowlisted read APIs, consent/revocation, no PWA secret storage, no vehicle actuator calls. Design only; no backend or OAuth live test.
- `docs/I6_AUREN_EVENT_PROTOCOL_v1.md`: vendor-neutral evidence event schema and adapter contract for AUREN ingestion. Proposal only; not yet connected to a running AUREN service.

### CI execution and failure preservation
- First v1.2 CI run ID `47046084597` failed at `node --check field-node/app.js`.
- Exact cause from job log: an escaped literal `\\n` was inserted between `allMissions` and `putMission`, producing SyntaxError at line 11. Static test was skipped. This failure is preserved; it is not reported as a pass.
- Corrected in commit `b4cb1146fc10b064659d302901cbfeeb8123da51`.
- Follow-up CI run ID `47046164023`, job `144046340169`: completed SUCCESS. `node --check field-node/app.js` SUCCESS; `node tests/i6-field-node-static.test.cjs` SUCCESS. Log prints: `I6 Field Node v1.2 static invariants: PASS (not a browser/device runtime test)`.
- This proves syntax and static source invariants only; it does not prove browser execution, IndexedDB behavior on Android, backup/restore roundtrip, camera/microphone/GPS permissions, PWA installation, or vehicle/API connectivity.

### Current official evidence re-check
- Hyundai Developers API guide documents OAuth login, registered redirect URI, authorization code, access/refresh tokens and vehicle-level access consent. Console docs distinguish account/data API redirect and revocation callback. Data API catalog lists specification, driving, mileage, vehicle status and driving-habit categories; some endpoints are still in development.
- Official CE1 2024 Korean Ioniq 6 manual documents RSPA: smart-key forward/backward buttons, approximately 4 m operation range, hold-to-move / release-to-pause, cabin empty, doors/trunk closed, obstacles pause operation, 7 m maximum per activation, timeout and automatic P/EPB on completion/cancel. Use only direct human operation with visibility; no key automation or RF replay.
- Current commaai/openpilot CARS table explicitly lists Ioniq 6 HDA II 2023-24 as ACC `Stock`, connector Hyundai P; without HDA II as ACC `Stock`, connector Hyundai L. This means stock ACC remains; it does not establish openpilot lateral/longitudinal control for Ioniq 6. No Comma 4 purchase or installation is justified by the row.
- Hyundai 2025 Digital Key 2 smartphone compatibility list marks Galaxy S20 Ultra NFC (not UWB). This supports NFC touch-key compatibility category only; not UWB proximity or phone-operated RSPA.

Sources:
- https://developers.hyundai.com/web/v1/hyundai/guide_api
- https://developers.hyundai.com/web/v1/hyundai/guide_console
- https://developers.hyundai.com/web/v1/hyundai/data_api
- https://ownersmanual.hyundai.com/full_webhelp/CE1/2024/ko_KR/idc25ea14ed1f.html
- https://ownersmanual.hyundai.com/full_webhelp/CE1/2024/ko_KR/idc25ea14ed1f.html
- https://github.com/commaai/openpilot/blob/master/docs/CARS.md
- https://www.hyundai.com/content/dam/hyundai/kr/ko/images/customer-service/bluelink/bluelink-service/digital-key-2/digital-key-2-dkc-smartphone-list-250228.pdf

### Superseding state corrections
- User explicitly confirmed all previously queried vehicle equipment / Bluelink / remote parking capability is present. Treat these as user-confirmed configuration for design; do not ask again. This is not independent inspection.
- Earlier generic status text saying trim, RSPS equipment and Bluelink entitlement UNKNOWN is superseded by user confirmation. Live Hyundai API project permission, vehicle OAuth consent and endpoint availability remain NOT_RUN.
- Actual phone SKU/Android version, deployed PWA, real browser storage, live API connection and physical vehicle operation remain NOT_RUN.


## 15. IVS-0R integrated source validation — PWA v1.3 + OAuth bootstrap (2026-12-03)

### Field Node v1.3
- IndexedDB DB_VERSION=3.
- Events carry `schema: i6.auren.event.v1`, `recorded_at_utc`, `epistemic_status: OBSERVED`, explicit provenance and local-only consent metadata.
- Existing v1/v2 events are upgraded during IndexedDB onupgradeneeded using the event's `oldVersion`; legacy mission data is migrated and active mission ID survives reload.
- Full backup and restore includes media bytes, bounded to 100 MiB media / 150 MiB archive; digest mismatch blocks restore before atomic write; missing digest is reported as indeterminate.
- Source code does not implement any vehicle actuator command or token-bearing browser client.

### Cloudflare Worker OAuth bootstrap
- Files: `worker/src/index.js`, `worker/migrations/0001_init.sql`, `worker/wrangler.toml`, `worker/package.json`, `worker/tests/security.test.mjs`, `worker/README.md`.
- Implements server-side authorization-code exchange, 10-minute hashed one-time state, Secure/HttpOnly/SameSite=Lax cookies, AES-256-GCM encrypted token bundle in D1, expiring hashed owner session, same-origin authenticated local token deletion, and status response without tokens.
- The OAuth bootstrap does NOT yet implement Hyundai vehicle-data endpoints, token refresh, provider consent revocation, Bluelink actions, or vehicle actuation. No API response is available yet.
- Wrangler asset directory references the existing `field-node/`; D1 ID is intentionally a placeholder.
- No Cloudflare account was accessed, no database created, no secrets set, no redirect URI registered, and no deployment performed. These require account owner action.

### Free-tier feasibility research
Cloudflare official documentation (checked 2026-12-03):
- Workers Free: 100,000 requests/day; 10 ms CPU/invocation.
- D1 Free: 5 million rows read/day, 100,000 rows written/day, 5 GB aggregate storage.
- Worker Secrets are the documented mechanism for API keys/auth tokens; plaintext vars must not hold secrets.
- Free quotas are bounded and D1 operations fail after daily limits; this is not an unlimited availability guarantee.
Sources:
- https://developers.cloudflare.com/workers/platform/pricing/
- https://developers.cloudflare.com/workers/platform/limits/
- https://developers.cloudflare.com/workers/configuration/secrets/
- https://developers.cloudflare.com/d1/reference/faq/

### CI result
Latest run ID `47046694337`, job `144048127732`: terminal SUCCESS.
- Field Node v1.3 static invariants: PASS.
- Field Node JavaScript syntax check: PASS.
- Worker JavaScript syntax check: PASS.
- Worker security tests: 5 passed (state comparison, cookie parser, SHA-256 state hash, AES-GCM roundtrip/wrong-key rejection, key-length enforcement).
- CI log explicitly says PWA test is static only; no browser or phone test.
- Prior failure run `47046084597` and its literal-newline syntax defect remain preserved in section 14.

### Final evidence boundary
Verified: source changes are committed; latest CI job is terminal SUCCESS; official Hyundai OAuth guide and Cloudflare limits/secrets docs were reviewed.
NOT_RUN: live Hyundai OAuth, data consent, vehicle API response, Cloudflare deploy, PWA hosting, S20 Ultra install/runtime, IndexedDB migration/backup restore on device, GPS/photo/audio capture, vehicle hardware interfaces, physical RSPA action.
NOT_SUPPORTED: GPT direct steering, propulsion, brake, gear, key/RF replay or unattended vehicle movement.


## 16. Follow-up: owner-authenticated refresh and Hyundai data API boundary (2026-12-03)

### Additional source changes
- Worker now implements `POST /api/refresh` with same-origin and owner-session checks; it decrypts the stored refresh token server-side, exchanges it at Hyundai's documented token endpoint, encrypts the rotated bundle and updates expiry metadata.
- Owner session is stored as a SHA-256 hash in D1; cookie is Secure/HttpOnly/SameSite=Lax, path-scoped to /api, and expires after 30 days.
- PWA now has Hyundai account connect, status, token refresh and local token disconnect controls. Service worker explicitly bypasses `/api/*` and `/oauth/*`, preventing stale OAuth/API responses from being cached.
- Local disconnect deletes stored tokens and owner sessions only; it does not claim to revoke Hyundai's provider-side data consent.

### Latest CI evidence
- Run ID `47046974354`, job `144049046368`: terminal SUCCESS.
- Field Node v1.3 static invariants PASS.
- PWA syntax PASS.
- Worker syntax PASS.
- Worker tests: 6 passed, 0 failed; includes source boundary test, state comparison, cookie parsing, SHA-256, AES-GCM roundtrip/wrong-key rejection and key-length enforcement.
- No browser, device or live OAuth test was performed.

### Newly verified Hyundai data API workflow
- Official Hyundai guide explicitly requires third-party data-sharing consent after Account API OAuth and before Data API responses.
- Account API Redirect URL, Data API Redirect URL and Data API Callback URL are separate console settings.
- After consent, the car list API returns carId; official guide examples use `GET /api/v1/car/profile/carlist` and `GET /api/v1/car/status/{carId}/dte` on `dev.kr-ccapi.hyundai.com`.
- Hyundai specification documents odometer at `GET /api/v1/car/status/{carId}/odometer`; it is updated at ignition-off, not a real-time stream.
- Location API use is held: Hyundai's commercial guide says vehicle location usage requires location-based service operator status and related legal duties.
- Therefore Worker remains OAuth + refresh bootstrap only. Data reads are DISABLED until the Hyundai-specific consent endpoint and callback are confirmed against Hyundai's own spec, project permissions are granted, and retention/legal conditions are verified. A Genesis-only consent spec is not treated as sufficient evidence for Hyundai Ioniq 6.
- No raw vehicle data is added to AUREN until consent scope and retention rules are confirmed.

Sources:
- https://developers.hyundai.com/web/v1/hyundai/guide_api
- https://developers.hyundai.com/web/v1/hyundai/guide_console
- https://developers.hyundai.com/web/v1/hyundai/specification/data/carprofile_carlist
- https://developers.hyundai.com/web/v1/hyundai/specification/data/status_odometer
- https://developers.hyundai.com/web/v1/hyundai/guide_launch
- https://developers.hyundai.com/web/v1/hyundai/terms_of_use
