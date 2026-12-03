# I6 Physical Agent — Smartphone-Only Baseline v1

Status: research-backed design baseline; no vehicle-side code or controls changed.
Target vehicle: Hyundai Ioniq 6, Korean market, 2023 model; reported head-unit software `CEEV.KOR.S5W_M.V039.001.260902`.
Available hardware: one Galaxy S20 Ultra. Comma 4 and Chestnut are not owned and are not prerequisites.

## 0. Objective

Use the Ioniq 6 as a human-supervised mobile field node for an external GPT agent:
- observe and collect field evidence;
- attach time and location provenance;
- retrieve owner-consented vehicle data through official Hyundai APIs where supported;
- analyze collected evidence with GPT;
- create and track field missions;
- support only bounded, explicitly approved convenience actions.

The system is not an autonomous-driving system. GPT must not generate steering, braking, propulsion, gear, or other safety-critical commands. The driver remains responsible for driving. The phone is not a replacement for ADAS, dashcam certification, or vehicle safety systems.

## 1. Hardware baseline

Samsung's Korean support page for the carrier Galaxy S20 Ultra 5G lists an octa-core CPU, 12 GB RAM, 256 GB storage, microSD expansion, a 108 MP + 12 MP + 48 MP + VGA rear camera array, and 8K/24 fps recording. Samsung's regional business specification lists USB 3.2 Gen 1, GPS/GLONASS/BeiDou/Galileo, Wi-Fi 6, Bluetooth 5.0, DeX, accelerometer, barometer, gyroscope and geomagnetic sensor.
- Korean model reference: https://www.samsung.com/sec/support/model/SM-G988NZKAKOC/
- Additional Samsung hardware specification: https://www.samsung.com/lb/business/smartphones/galaxy-s/galaxy-s20-ultra-sm-g988bzaumid/

Exact user's regional SKU, RAM/storage variant, Android version, security patch and battery health are not yet verified. Read them from Settings > About phone / Software information before setting performance limits.

## 2. Target architecture

```
GPT / ChatGPT (planning, reasoning, report generation)
                  |
       Mission + Evidence Protocol
                  |
     I6 Physical Agent Gateway (future)
          /                 \
 Phone Field Node       Hyundai Data API
 camera/GPS/audio       owner-consented data
 sensors/local store    status/location/odometer
          |
     Ioniq 6 (human-driven)
          |
  future optional adapters:
  Comma 4 / Chestnut / other robots
```

The phone is the first sensor and communication node. The vehicle is the mobility platform, not a software target to overwrite. Comma 4 and Chestnut are optional later adapters; the current design must work without either.

## 3. Implementable functions with current equipment

| Function | Current implementation | Boundary |
|---|---|---|
| Field photo/video | S20 Ultra camera, initiated by user | no guaranteed unattended background camera |
| Position | Android location provider / browser geolocation with permission | foreground-first; background tracking requires separate permission and compliant service |
| Voice notes | user-started recording | microphone permission and foreground operation |
| Vehicle state | Hyundai Developers Data API after project registration, OAuth and consent | not raw CAN, not guaranteed real-time telemetry |
| Mission planning | ChatGPT conversation / structured mission record | GPT does not silently operate the phone |
| Evidence store | phone local storage and user-controlled Drive/GitHub backup | no automatic external transmission without approval |
| Field analysis | upload selected evidence to ChatGPT | user chooses what to share |
| Vehicle convenience actions | only official API actions explicitly available and separately approved | no driving-control commands |

## 4. Android constraints and workaround

Android restricts starting foreground services from the background, especially services that need camera, microphone or location while-in-use permissions. Android 14+ requires declared foreground-service types and runtime prerequisites.
Sources:
- https://developer.android.com/develop/background-work/services/fgs/restrictions-bg-start
- https://developer.android.com/about/versions/14/changes/fgs-types-required

Design response:
1. Start a field session while the app is visible.
2. Show a persistent session indicator and notification for any foreground location service.
3. Use explicit user action to start camera or microphone capture.
4. Save each observation locally with timestamp, location accuracy, source, consent and integrity hash.
5. Do not promise continuous camera/microphone capture after the app is backgrounded or the screen is off.
6. On interruption, persist the last completed observation and mark the session interrupted; resume only after user action.

## 5. Hyundai API integration

Official Hyundai Developers flow:
1. Register a development project in the service console.
2. Configure Client ID, Client Secret and redirect URLs.
3. Link the owner's Hyundai account and select the vehicle.
4. Obtain OAuth tokens.
5. Complete third-party data-sharing consent.
6. Obtain the vehicle's carId and call only APIs enabled for that project/vehicle.

Official sources:
- API usage / OAuth flow: https://developers.hyundai.com/web/v1/hyundai/guide_api
- Console and client-secret handling: https://developers.hyundai.com/web/v1/hyundai/guide_console
- Data API catalogue: https://developers.hyundai.com/web/v1/hyundai/data_api
- FAQ / development usage limits: https://developers.hyundai.com/web/v1/hyundai/faqs

Data API pages describe vehicle status, last parked location, odometer/range and driving-habit information. Some APIs are still in development; actual availability depends on project permission, CCS enrollment, consent and vehicle support. Error codes include no data, missing consent, no permission, service unavailable and remote control unavailable.

Security requirements:
- Never put Client Secret, access token or refresh token in a public GitHub repository, browser JavaScript, prompt, screenshot or client-side app bundle.
- Do not scrape the Bluelink app or reuse its private session.
- A server-side token broker is required before production integration. If no secure free backend is available, keep the API adapter disabled and use manual export / official app observations.
- Store only the minimum vehicle data required; support consent revocation and deletion.

## 6. Data contract (v1)

Every observation must contain:
- `event_id`: unique random identifier
- `mission_id`: optional mission identifier
- `observed_at_utc`: ISO-8601 timestamp
- `source`: `phone_camera`, `phone_gps`, `phone_audio`, `hyundai_api`, or `manual`
- `payload_type`: `photo`, `video`, `audio_note`, `location`, `vehicle_status`, or `text`
- `payload_ref`: local file or record reference; never a guessed public URL
- `latitude`, `longitude`, `accuracy_m`: nullable, with accuracy preserved
- `consent_scope`: what was explicitly approved for collection/sharing
- `integrity_sha256`: hash of the stored payload when available
- `verification_state`: `observed`, `derived`, `inferred`, or `unverified`

Never label a model inference as a direct sensor observation. Preserve missing data and collection failures.

## 7. Mission / action policy

Allowed v1 actions:
- create a research or inspection mission;
- propose a destination or route for the driver to review;
- ask the driver/passenger to capture a photo or voice note while safely stopped;
- summarize observations and generate a report;
- retrieve owner-consented, supported vehicle status data;
- propose official convenience actions for explicit confirmation.

Disallowed:
- GPT-issued steering, braking, acceleration, gear or autonomous movement;
- bypassing driver monitoring or factory safety interlocks;
- writing to vehicle CAN or ECUs for actuation;
- unattended vehicle movement;
- recording people or private locations without a lawful basis and appropriate notice/consent.

## 8. NEMESIS / HMG-API boundary

The current HMG-API upstream changelog reports the Korean Ioniq 6 CEEV.KOR 260902 map at 333/351 hook points, derived from a Car Report. This is not full hook coverage and is not proof that all hooks work on this exact vehicle.
- https://github.com/Open-HMG/HMG-API/blob/main/CHANGELOG.md
- https://github.com/Open-HMG/HMG-API

The current public HMG-API supported-car table does not list a checked Korean Ioniq 6 hook map. Keep head-unit modifications out of the v1 critical path. Preserve the stock head unit and use official APIs / phone sensors first. Do not bypass NEMESIS compatibility checks or perform OTA/app_process/boot-partition modifications as part of this project.

## 9. Comma 4 / Chestnut future adapter boundary

Comma's public API documents uploaded openpilot routes, 1 Hz GPS path data and JPEG frames extracted every 5 seconds. This is cloud-derived uploaded log data, not a guaranteed live camera API:
- https://api.comma.ai/
- https://docs.comma.ai/concepts/logs/

When hardware is later acquired, add a `comma_connector` that imports authorized route/log evidence. Chestnut becomes an optional compute adapter. Do not make either device a prerequisite for v1, and do not connect experimental model outputs to vehicle actuation.

## 10. Smartphone-only implementation sequence

### Phase A — verify phone
Record exact model number, Android version, One UI version, security patch, available storage, battery health and whether microSD is present. Do not infer these from the product family.

### Phase B — field evidence MVP
Build a mobile-first, installable web app or Android app with:
- mission creation;
- user-triggered photo / audio capture;
- foreground GPS capture;
- local-first evidence records;
- export as JSON + media bundle;
- explicit share-to-ChatGPT action;
- interruption and storage-full handling.

### Phase C — vehicle data
Register Hyundai Developers project, confirm exact API permissions and Ioniq 6 compatibility, then implement OAuth through a secure server-side broker. Until then, no credential entry into a public client.

### Phase D — GPT loop
GPT creates a mission → driver reviews → phone records evidence → user shares selected evidence → GPT analyzes → user accepts or rejects next mission. This is the first safe, genuinely bidirectional physical-agent loop.

### Phase E — extension
Add Comma 4, Chestnut, external sensors or robots only through versioned adapters using the same observation schema and safety gateway.

## 11. Acceptance tests

- AT-01: airplane mode; create mission and store text/photo locally.
- AT-02: location denied; record mission with location marked unavailable, not fabricated.
- AT-03: GPS low accuracy; retain accuracy value and mark weak location.
- AT-04: app backgrounded; no claim of continuous camera/microphone capture.
- AT-05: process killed / phone rebooted; recover saved observations and mark session interruption.
- AT-06: storage full; stop capture safely and preserve prior records.
- AT-07: Hyundai API no-consent / no-data / no-permission; surface exact error without retry loops.
- AT-08: revoked consent; stop API collection and remove data according to applicable requirements.
- AT-09: GPT output cannot invoke vehicle actuation.
- AT-10: export/import round-trip preserves event IDs, timestamps, source, accuracy and SHA-256.

## 12. Known unknowns

- Exact S20 Ultra SKU, OS version, One UI version and battery condition.
- Whether the user's Hyundai Developers project already has API permissions and vehicle consent.
- Which vehicle data endpoints are enabled for this exact Ioniq 6.
- Whether the vehicle's current connectivity service returns fresh data at the required cadence.
- Whether any specific external sensor is already available.
- No real-world field test, Android app build, Hyundai API call or vehicle integration has been executed by this document.

## 13. Evidence ledger

| Claim | Evidence | Confidence / boundary |
|---|---|---|
| S20 Ultra has camera, 12 GB/256 GB variant, microSD support | Samsung Korea model page | SKU variant must be checked on user's handset |
| S20 Ultra supports USB 3.2 Gen 1, GPS multi-constellation, Wi-Fi 6, DeX and listed sensors | Samsung business specification | regional SKU may differ |
| Hyundai OAuth requires project setup, redirect URL, user authorization and consent | Hyundai Developers guide | direct primary source |
| Hyundai API includes vehicle status / location / driving data | Hyundai Developers data API pages | endpoint/model coverage varies |
| Android background capture has service/permission limits | Android Developers | applies according to Android version and target SDK |
| Comma logs expose uploaded route GPS and 5-second frames | Comma API docs | only if Comma hardware/logs exist |
| Korean CEEV 260902 HMG-API map is 333/351 | upstream changelog | map coverage, not complete runtime validation |

---
This document is a design and implementation specification. It does not claim that an app has been built, an API connected, or a vehicle action executed.


## 14. Prototype implementation record (2026-12-03)

A smartphone-first PWA source prototype has now been added under `field-node/`:
- `index.html`: Korean mobile-first interface
- `app.js`: mission state, IndexedDB records, explicit GPS capture, photo selection/capture, explicit audio recording, JSON manifest export and per-item media download
- `manifest.webmanifest`: installable web-app metadata
- `sw.js`: offline app-shell cache
- `README.md`: GitHub Pages deployment instructions and limitations

GitHub branch: `feature/hyundai-oauth-readonly-bridge-20261203`
Prototype source commit: `a5456ec89b318ae25f8159f60ed99ca88585775d`
README commit: `26b275536f1738c4ff0bc37766fa84269953755c`

Verification boundary:
- GitHub create operations succeeded and all five prototype source files plus this specification were fetched back successfully.
- This is source persistence verification only. GitHub Pages deployment, browser execution, IndexedDB persistence, camera/microphone permissions, GPS accuracy, offline behavior and Galaxy S20 Ultra runtime have NOT been tested.
- No Hyundai OAuth credentials or vehicle data were accessed.
- No vehicle firmware, head unit, CAN bus or ECU was changed.


## 9. Field Node v1.3 implementation status (2026-12-03)
- IndexedDB v3 stores events and missions separately; v1/v2 event rows are upgraded with AUREN event schema, UTC recording time and initial epistemic state OBSERVED.
- Active mission ID persists across reloads; legacy localStorage mission metadata is migrated into IndexedDB.
- Full JSON backup/restore includes media blobs as base64, validates SHA-256 when available, rejects mismatches before the atomic restore transaction, and reports verified vs indeterminate media separately.
- Backup/restore is bounded to 100 MiB total media and 150 MiB archive; large data sets require split archives. Backups are not encrypted by this PWA.
- Storage quota failures are surfaced as failures. Media picker provenance is never represented as direct camera capture.
- CI validates JavaScript syntax and static invariants. Browser, Android device, IndexedDB migration, media round-trip, geolocation permission, and PWA install remain NOT_RUN.
