# I6 Field Node (local-first PWA)

A first mobile prototype for the smartphone-only Ioniq 6 field-agent project.

## What it currently does

- Create and save a local mission.
- Save text observations.
- Capture one photo at a time through the phone's file/camera picker.
- Record an audio note after an explicit user action.
- Record one GPS fix after an explicit user action.
- Store observations and media blobs in browser IndexedDB.
- Export an observation manifest as JSON and download each media file individually.
- Cache the app shell for offline reopening after the first successful load.

## What it does not do

- No Hyundai API login or vehicle connection.
- No automatic background camera, microphone or GPS collection.
- No Comma 4 / Chestnut support.
- No GPT API call or automatic upload.
- No CAN access, vehicle actuation or autonomous driving.
- No cloud backup. Local browser data can be lost if site data is cleared or the device fails.

## Deploy on a phone using GitHub Pages

1. Open the repository in a browser and go to **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select branch `feature/hyundai-oauth-readonly-bridge-20261203` and folder `/ (root)`, then save.
4. After GitHub Pages publishes the branch, open:
   `https://gmodrasa7-rgb.github.io/Ioniq6-AG/field-node/`
5. In Chrome on the Galaxy S20 Ultra, use the browser menu → **Add to Home screen** / **Install app**.

If the repository's Pages feature is disabled or the branch is not offered, enable Pages for the repository first. Publishing is not confirmed by this commit.

## Safe-use instructions

- Start a mission and all capture actions while parked.
- Do not operate the phone, camera or microphone while driving.
- GPS and media permissions are requested by the browser when needed.
- Keep the persistent browser/app indication visible during any recording.
- Export the JSON manifest and download important media separately; both are needed for a complete backup.
- Do not store Hyundai Client Secret, OAuth access token or refresh token in this PWA or in GitHub.

## Verification status

Source files were committed to the research branch and fetched back from GitHub. The app has not yet been deployed to GitHub Pages or runtime-tested on the Galaxy S20 Ultra. Treat it as an experimental prototype until the acceptance tests in `../I6_PHYSICAL_AGENT_SMARTPHONE_ONLY_v1.md` pass.
