import test from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import app from "../backend/server.js";
import config from "../backend/config.js";
test("configuration never exposes privileged keys", () => {
  const oldKey = process.env.SUPABASE_PUBLISHABLE_KEY;
  const oldUrl = process.env.SUPABASE_URL;
  process.env.SUPABASE_URL = "https://example.supabase.co";
  try {
    for (const key of [
      "sb_secret_topsecret",
      `eyJ.${Buffer.from('{"role":"service_role"}').toString("base64url")}.sig`,
      "invalid",
    ]) {
      process.env.SUPABASE_PUBLISHABLE_KEY = key;
      assert.equal(config.publicConfig().publishableKey, "");
      assert.equal(config.publicConfig().configured, false);
    }
  } finally {
    if (oldKey === undefined) delete process.env.SUPABASE_PUBLISHABLE_KEY;
    else process.env.SUPABASE_PUBLISHABLE_KEY = oldKey;
    if (oldUrl === undefined) delete process.env.SUPABASE_URL;
    else process.env.SUPABASE_URL = oldUrl;
  }
});
test("server serves only production assets and returns secure errors", async () => {
  const page = await request(app).get("/");
  assert.equal(page.status, 200);
  assert.ok(page.headers["content-security-policy"]);
  for (const file of [
    "/backend/.env",
    "/backend/server.js",
    "/package.json",
    "/api/_db.js",
  ])
    assert.equal((await request(app).get(file)).status, 404);
  const missing = await request(app).get("/api/batches");
  assert.equal(missing.status, 404);
  assert.equal(missing.body.message, "Endpoint not found");
});
