const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
});
const b64 = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes)));
const unb64 = (s) => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const randomHex = (n=32) => [...crypto.getRandomValues(new Uint8Array(n))].map(x=>x.toString(16).padStart(2,"0")).join("");
async function signState(payload, keyB64) {
  const key=await crypto.subtle.importKey("raw",unb64(keyB64),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
  return b64(await crypto.subtle.sign("HMAC",key,new TextEncoder().encode(payload)));
}
async function verifyState(state,keyB64) {
  const parts=state.split(".");
  if(parts.length!==3) return false;
  const [issued,nonce,signature]=parts;
  const ts=Number(issued);
  if(!Number.isSafeInteger(ts)||Date.now()-ts>300000||ts>Date.now()+30000||!/^[a-f0-9]{64}$/.test(nonce)) return false;
  const expected=await signState(issued+"."+nonce,keyB64);
  return signature===expected;
}

async function encrypt(text, keyB64) {
  const key = await crypto.subtle.importKey("raw", unb64(keyB64), "AES-GCM", false, ["encrypt"]);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt({name:"AES-GCM",iv}, key, new TextEncoder().encode(text));
  return JSON.stringify({iv:b64(iv),data:b64(data)});
}
async function decrypt(blob, keyB64) {
  const v=JSON.parse(blob);
  const key=await crypto.subtle.importKey("raw",unb64(keyB64),"AES-GCM",false,["decrypt"]);
  const plain=await crypto.subtle.decrypt({name:"AES-GCM",iv:unb64(v.iv)},key,unb64(v.data));
  return new TextDecoder().decode(plain);
}
function requireEnv(env) {
  for (const k of ["HYUNDAI_CLIENT_ID","HYUNDAI_CLIENT_SECRET","HYUNDAI_REDIRECT_URI","TOKEN_ENCRYPTION_KEY","TOKENS"]) {
    if (!env[k]) throw new Error("Missing configuration: "+k);
  }
  if (!env.HYUNDAI_REDIRECT_URI.startsWith("https://")) throw new Error("Redirect URI must use HTTPS");
  if (unb64(env.TOKEN_ENCRYPTION_KEY).length !== 32) throw new Error("TOKEN_ENCRYPTION_KEY must be base64 for exactly 32 random bytes");
}
export default {
 async fetch(request, env) {
  const url=new URL(request.url);
  if (request.method!=="GET") return json({error:"GET only"},405);
  if (url.pathname==="/health") return json({ok:true,mode:"read-only",storage:"encrypted KV"});
  try { requireEnv(env); } catch(e) { return json({ok:false,error:e.message},503); }
  const base=env.HYUNDAI_OAUTH_BASE || "https://prd.kr-ccapi.hyundai.com";
  if (url.pathname==="/login") {
    const payload=Date.now()+"."+randomHex(32);
    const state=payload+"."+await signState(payload,env.TOKEN_ENCRYPTION_KEY);
    const auth=new URL("/api/v1/user/oauth2/authorize",base);
    auth.searchParams.set("client_id",env.HYUNDAI_CLIENT_ID);
    auth.searchParams.set("redirect_uri",env.HYUNDAI_REDIRECT_URI);
    auth.searchParams.set("response_type","code");
    auth.searchParams.set("state",state);
    return Response.redirect(auth.toString(),302);
  }
  if (url.pathname==="/oauth/callback") {
    const code=url.searchParams.get("code"), state=url.searchParams.get("state");
    if (!code || !state || !(await verifyState(state,env.TOKEN_ENCRYPTION_KEY))) return json({error:"Missing/invalid/expired OAuth state"},400);
    const basic=btoa(env.HYUNDAI_CLIENT_ID+":"+env.HYUNDAI_CLIENT_SECRET);
    const body=new URLSearchParams({grant_type:"authorization_code",code,redirect_uri:env.HYUNDAI_REDIRECT_URI});
    const resp=await fetch(new URL("/api/v1/user/oauth2/token",base),{method:"POST",headers:{Authorization:"Basic "+basic,"Content-Type":"application/x-www-form-urlencoded"},body});
    const token=await resp.json().catch(()=>({}));
    if (!resp.ok || !token.access_token) return json({error:"Hyundai token exchange failed",httpStatus:resp.status},502);
    const safe={access_token:token.access_token,refresh_token:token.refresh_token||null,expires_in:token.expires_in||0,received_at:new Date().toISOString()};
    await env.TOKENS.put("hyundai-token",await encrypt(JSON.stringify(safe),env.TOKEN_ENCRYPTION_KEY));
    return new Response("Hyundai account OAuth completed. Tokens are encrypted at rest and never displayed. Next: third-party data consent and vehicle-list API.",{headers:{"content-type":"text/plain; charset=utf-8","cache-control":"no-store"}});
  }
  if (url.pathname==="/status") {
    const blob=await env.TOKENS.get("hyundai-token");
    if (!blob) return json({mode:"read-only",accountAuthorization:"not_authorized",thirdPartyDataConsent:"not_implemented",vehicleList:"not_run",firstVehicleRead:"not_run"});
    try {
      const t=JSON.parse(await decrypt(blob,env.TOKEN_ENCRYPTION_KEY));
      return json({mode:"read-only",accountAuthorization:"token_received",tokenReceivedAt:t.received_at,expiresInSeconds:t.expires_in,thirdPartyDataConsent:"not_implemented",vehicleList:"not_run",firstVehicleRead:"not_run"});
    } catch { return json({error:"Encrypted token could not be decrypted; check encryption key"},500); }
  }
  return json({service:"Ioniq6-AUREN mobile cloud bridge",routes:["/health","/login","/oauth/callback","/status"],mode:"read-only"});
 }
};
