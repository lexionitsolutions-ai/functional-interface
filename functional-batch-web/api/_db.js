const { createClient } = require("@supabase/supabase-js");
const { publicConfig } = require("../backend/config");

function database() {
  const config = publicConfig();
  if (!config.configured) throw new Error("Supabase is not configured");
  return createClient(config.url, config.publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
function check(result) {
  if (result.error) throw result.error;
  return result.data;
}
function legacyBatch(row) {
  return row && {
    _id: row.id, name: row.name, musicKey: row.music_key,
    exercises: row.exercises, createdAt: row.created_at, updatedAt: row.updated_at,
  };
}
function payload(body) {
  return { name: body.name.trim(), music_key: body.musicKey || "energetic", exercises: body.exercises };
}
function validId(id) {
  return typeof id === "string" && /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(id);
}
async function listBatches() {
  return check(await database().from("fb_batches").select("*").is("owner_id", null).order("created_at", { ascending: false })).map(legacyBatch);
}
async function createBatch(body) {
  return legacyBatch(check(await database().from("fb_batches").insert({ ...payload(body), owner_id: null, rest_seconds: 0 }).select().single()));
}
async function updateBatch(id, body) {
  if (!validId(id)) return null;
  return legacyBatch(check(await database().from("fb_batches").update(payload(body)).eq("id", id).is("owner_id", null).select().maybeSingle()));
}
async function deleteBatch(id) {
  if (!validId(id)) return null;
  return legacyBatch(check(await database().from("fb_batches").delete().eq("id", id).is("owner_id", null).select().maybeSingle()));
}
function validateBatchPayload(body) {
  if (!body || typeof body.name !== "string" || !body.name.trim() || body.name.trim().length > 100) return "Batch name must contain 1 to 100 characters";
  if (!Array.isArray(body.exercises) || body.exercises.length < 1 || body.exercises.length > 200) return "A batch needs 1 to 200 exercises";
  if (body.musicKey != null && !["energetic", "peaceful", "meditation", "yoga", "nature"].includes(body.musicKey)) return "Invalid musicKey";
  for (const ex of body.exercises) {
    if (!ex || typeof ex.name !== "string" || !ex.name.trim() || ex.name.length > 100 || typeof ex.videoId !== "string" || !/^[A-Za-z0-9_-]{11}$/.test(ex.videoId)) return "Each exercise needs a name and valid YouTube video ID";
    if (![ex.start, ex.end, ex.reps, ex.repTime].every(Number.isFinite) || ex.start < 0 || ex.end <= ex.start || ex.end > 86400 || !Number.isInteger(ex.reps) || ex.reps < 1 || ex.reps > 1000 || ex.repTime < 0.5 || ex.repTime > 60) return "Invalid exercise timing or repetitions";
  }
  return "";
}
function sendError(res, status, message) {
  return res.status(status).json({ message });
}
module.exports = { listBatches, createBatch, updateBatch, deleteBatch, validateBatchPayload, sendError };
