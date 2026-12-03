import "dotenv/config";
import express from "express";
import crypto from "node:crypto";

const app = express();
app.disable("x-powered-by");

const { HYUNDAI_CLIENT_ID, HYUNDAI_CLIENT_SECRET, HYUNDAI_REDIRECT_URI } = process.env;
const oauthBase = process.env.HYUNDAI_OAUTH_BASE || "https://prd.kr-ccapi.hyundai.com";
const port = Number(process.env.PORT || 3000);

if (!HYUNDAI_CLIENT_ID || !HYUNDAI_CLIENT_SECRET || !HYUNDAI_REDIRECT_URI) {
  console.error("Missing required environment variables. Copy .env.example to .env and fill values locally.");
  process.exit(1);
}
if (!HYUNDAI_REDIRECT_URI.startsWith("https://")) {
  console.error("Refusing non-HTTPS redirect URI. Register and use a real HTTPS callback URL.");
  process.exit(1);
}

let pendingState = null;
let pendingStateExpiresAt = 0;
let accessToken = null;
let refreshToken = null;
let tokenExpiresAt = 0;
let lastError = null;

app.get("/", (_req, res) => {
  res.type("text").send("Ioniq6-AUREN read-only bridge is running. Visit /login to begin Hyundai account authorization.");
});

app.get("/health", (_req, res) => res.json({ ok: true, mode: "read-only", oauthConfigured: true }));

app.get("/login", (_req, res) => {
  pendingState = crypto.randomBytes(32).toString("hex");
  pendingStateExpiresAt = Date.now() + 5 * 60 * 1000;
  const url = new URL("/api/v1/user/oauth2/authorize", oauthBase);
  url.searchParams.set("client_id", HYUNDAI_CLIENT_ID);
  url.searchParams.set("redirect_uri", HYUNDAI_REDIRECT_URI);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("state", pendingState);
  res.redirect(url.toString());
});

app.get("/oauth/callback", async (req, res) => {
  const { code, state, error } = req.query;
  if (error) {
    lastError = "Hyundai authorization returned an error; details intentionally not logged.";
    pendingState = null;
    return res.status(400).type("text").send("Hyundai authorization was not completed. Return to /login and retry after checking consent.");
  }
  const receivedState = typeof state === "string" ? Buffer.from(state) : Buffer.alloc(0);
  const expectedState = pendingState ? Buffer.from(pendingState) : Buffer.alloc(0);
  if (typeof code !== "string" || typeof state !== "string" ||
      !pendingState || Date.now() > pendingStateExpiresAt ||
      receivedState.length !== expectedState.length ||
      !crypto.timingSafeEqual(receivedState, expectedState)) {
    pendingState = null;
    return res.status(400).type("text").send("Invalid, expired, or mismatched OAuth state. Start again at /login.");
  }
  pendingState = null;

  try {
    const basic = Buffer.from(`${HYUNDAI_CLIENT_ID}:${HYUNDAI_CLIENT_SECRET}`, "utf8").toString("base64");
    const body = new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: HYUNDAI_REDIRECT_URI
    });
    const response = await fetch(new URL("/api/v1/user/oauth2/token", oauthBase), {
      method: "POST",
      headers: {
        "Authorization": `Basic ${basic}`,
        "Content-Type": "application/x-www-form-urlencoded"
      },
      body
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok || !payload.access_token) {
      lastError = `Token exchange failed (HTTP ${response.status}); response body withheld.`;
      return res.status(502).type("text").send("Token exchange failed. No credential or response body was logged. Check Hyundai project settings and support diagnostics.");
    }
    accessToken = payload.access_token;
    refreshToken = payload.refresh_token || null;
    tokenExpiresAt = Date.now() + Number(payload.expires_in || 0) * 1000;
    lastError = null;
    return res.type("text").send("Hyundai account authorization and token exchange succeeded. Tokens are held in memory only and are not displayed. Next: complete Hyundai third-party data consent and vehicle-list API flow.");
  } catch {
    lastError = "Network or parsing failure during token exchange; details withheld.";
    return res.status(502).type("text").send("Connection failed. Sensitive response details were not logged.");
  }
});

app.get("/status", (_req, res) => {
  res.json({
    mode: "read-only",
    accountAuthorization: accessToken ? "token_received" : "not_authorized",
    accessTokenExpiresAt: tokenExpiresAt ? new Date(tokenExpiresAt).toISOString() : null,
    refreshTokenPresent: Boolean(refreshToken),
    thirdPartyDataConsent: "not_implemented",
    vehicleList: "not_implemented",
    firstVehicleRead: "not_run",
    lastError
  });
});

app.listen(port, "127.0.0.1", () => {
  console.log(`Ioniq6-AUREN bridge listening on 127.0.0.1:${port}; secrets and tokens are never printed.`);
});
