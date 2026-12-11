const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");

process.env.SUPABASE_URL = "https://adapter-test.supabase.co";
process.env.SUPABASE_PUBLISHABLE_KEY = "sb_publishable_adapter_test";
const { validateBatchPayload } = require("../api/_db");
const collection = require("../api/batches");
const detail = require("../api/batches/[id]");
const realFetch = global.fetch;
const id = "11111111-1111-4111-8111-111111111111";
const exercise = { name: "Shoulder Tap", videoId: "LBp7ez0VzaI", start: 94, end: 100, reps: 10, repTime: 2 };
let rows = [];
before(() => {
  global.fetch = async (input, options) => {
    const request = new Request(input, options);
    const url = new URL(request.url);
    assert.equal(url.pathname, "/rest/v1/fb_batches");
    assert.equal(request.headers.get("apikey"), "sb_publishable_adapter_test");
    if (request.method === "POST") {
      const body = await request.json();
      assert.equal(body.owner_id, null);
      rows = [{ ...body, id, description: "Keep this metadata", rest_seconds: 0 }];
    } else {
      assert.equal(url.searchParams.get("owner_id"), "is.null");
      if (request.method === "PATCH") {
        assert.equal(url.searchParams.get("id"), `eq.${id}`);
        rows[0] = { ...rows[0], ...await request.json() };
      }
    }
    const result = rows.slice();
    if (request.method === "DELETE") rows = [];
    const data = request.headers.get("accept")?.includes("application/vnd.pgrst.object+json") ? result[0] : result;
    return new Response(JSON.stringify(data), { headers: { "Content-Type": "application/json" } });
  };
});
after(() => { global.fetch = realFetch; });
async function invoke(handler, method, body, query) {
  let result;
  const res = {
    code: 200,
    status(code) { this.code = code; return this; },
    setHeader() {},
    json(data) { result = { status: this.code, data }; return this; },
  };
  await handler({ method, body, query }, res);
  return result;
}
test("August API translates Supabase CRUD while preserving metadata and public scope", async () => {
  const body = { name: "Adapter test", musicKey: "yoga", exercises: [exercise] };
  const created = await invoke(collection, "POST", body);
  assert.equal(created.status, 201);
  assert.equal(created.data._id, id);
  assert.equal(created.data.musicKey, "yoga");
  assert.equal((await invoke(collection, "GET")).data.length, 1);
  const updated = await invoke(detail, "PUT", { ...body, name: "Edited" }, { id });
  assert.equal(updated.data.name, "Edited");
  assert.equal(rows[0].description, "Keep this metadata");
  assert.equal((await invoke(detail, "DELETE", null, { id })).status, 200);
  assert.equal((await invoke(collection, "GET")).data.length, 0);
  assert.equal((await invoke(detail, "DELETE", null, { id: "bad-id" })).status, 404);
});
test("invalid exercises are rejected before database writes", async () => {
  const body = { name: "Invalid", exercises: [{ ...exercise, reps: 1.5 }] };
  assert.match(validateBatchPayload(body), /timing or repetitions/);
  assert.equal((await invoke(collection, "POST", body)).status, 400);
});
