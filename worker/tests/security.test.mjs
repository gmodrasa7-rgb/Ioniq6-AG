import test from "node:test";\nimport fs from "node:fs";\nimport { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import { webcrypto } from "node:crypto";
if (!globalThis.crypto) globalThis.crypto = webcrypto;
import { safeEqual, parseCookies, hashState, encryptTokenBundle, decryptTokenBundle } from "../src/index.js";

test("Worker source enforces server-side OAuth and owner-session boundaries",()=>{\n  const source=fs.readFileSync(fileURLToPath(new URL("../src/index.js",import.meta.url)),"utf8");\n  assert.match(source,/grant_type:"refresh_token"/);assert.match(source,/ownerSession/);assert.match(source,/same_origin_required/);assert.match(source,/AES-GCM/);assert.match(source,/vehicle_data_reads_enabled:false/);assert.doesNotMatch(source,/console\\.log\\(/);\n});\ntest("state comparison rejects mismatch and length mismatch",()=>{
  assert.equal(safeEqual("abc","abc"),true);
  assert.equal(safeEqual("abc","abd"),false);
  assert.equal(safeEqual("abc","abcd"),false);
});
test("cookie parser handles encoded values",()=>{
  assert.deepEqual(parseCookies("a=one; i6_oauth_state=hello%20world"),{a:"one",i6_oauth_state:"hello world"});
});
test("state hash is stable and one-way shaped",async()=>{
  const a=await hashState("test-state"),b=await hashState("test-state"),c=await hashState("other-state");
  assert.equal(a,b);assert.notEqual(a,c);assert.match(a,/^[a-f0-9]{64}$/);
});
test("AES-GCM token bundle encrypts and decrypts without exposing plaintext",async()=>{
  const keyBytes=webcrypto.getRandomValues(new Uint8Array(32)),key=Buffer.from(keyBytes).toString("base64");
  const bundle={access_token:"secret-access",refresh_token:"secret-refresh"};
  const encrypted=await encryptTokenBundle(bundle,key);
  assert.notEqual(encrypted.ciphertext,Buffer.from(JSON.stringify(bundle)).toString("base64"));
  assert.deepEqual(await decryptTokenBundle(encrypted,key),bundle);
  await assert.rejects(()=>decryptTokenBundle(encrypted,Buffer.alloc(32,7).toString("base64")));
});
test("encryption key length is enforced",async()=>{
  await assert.rejects(()=>encryptTokenBundle({access_token:"x"},Buffer.from("short").toString("base64")));
});
