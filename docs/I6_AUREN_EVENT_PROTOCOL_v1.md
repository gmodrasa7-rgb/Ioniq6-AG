# I6 ↔ AUREN Physical Field Event Protocol v1

Status: schema proposal; not yet connected to a running AUREN service or GPT API.

## Purpose
Portable, vendor-neutral event format for phone observations, vehicle read-only snapshots, field missions and later optional sensor adapters. It records evidence; it is not a command format.

## Required event fields

- schema: `i6.auren.event.v1`
- event_id: UUID
- mission_id: UUID or null
- observed_at_utc: ISO-8601 UTC timestamp
- recorded_at_utc: ISO-8601 UTC timestamp
- source: `phone_gps`, `phone_media_picker`, `phone_camera_direct`, `phone_audio`, `hyundai_developers_readonly`, `manual`, or future adapter identifier
- payload_type: `text`, `location`, `photo`, `audio_note`, `vehicle_snapshot`
- payload: type-specific data
- media: optional MIME type, byte length, SHA-256, local archive reference
- provenance: user initiated / provider supplied / inferred; never label picker media as direct camera capture
- epistemic_status: one of AUREN-9 accepted states `OBSERVED`, `CONFIRMED`, `INFERRED`, `HYPOTHESIS`, `UNVERIFIED`, `REFUTED`, `SUPERSEDED`; newly captured phone events start at `OBSERVED`\n- verification_state: operational quality state such as `OBSERVED`, `VERIFIED`, `INDETERMINATE`, `NOT_RUN`, `FAILED` (not an AUREN claim epistemic status)
- consent: data categories and user authorization reference
- integrity: SHA-256 or explicit unavailable state

## Evidence rules

1. Observation is not verification. A saved record proves only local persistence.
2. A provider response is not proof of real-time status; preserve provider timestamp and retrieval timestamp.
3. GPS accuracy, source and timestamp are mandatory for geolocation claims.
4. If hashing is unavailable, integrity is INDETERMINATE, never VERIFIED.
5. Interrupted capture is NOT_RUN / INDETERMINATE; never mark as completed.
6. No secrets, access tokens, refresh tokens, client secrets, full VIN or raw account identifiers in events.
7. No steering, brake, throttle, gear or actuator command payloads exist in this schema.

## Adapter contract
Each adapter implements:
- capabilities(): static capability declaration with evidence URL/version;
- observe(request): returns event records only;
- health(): status, last success, last error class;
- export(): portable event archive;
- verify(event): integrity/provenance checks.

Future Comma/Chestnut adapters remain mock-only until hardware and support are verified. An adapter cannot gain actuation authority by declaring a capability.

## AUREN ingestion
Candidate event → schema validation → source/provenance checks → independent verification → adjudication ledger → promotion only after explicit policy gates. Failed and negative outcomes remain preserved.
