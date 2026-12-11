function publicConfig() {
  const url = process.env.SUPABASE_URL || "";
  const key = process.env.SUPABASE_PUBLISHABLE_KEY || "";
  let safeKey = key.startsWith("sb_publishable_");
  if (key.startsWith("eyJ")) {
    try {
      safeKey =
        JSON.parse(Buffer.from(key.split(".")[1], "base64url")).role === "anon";
    } catch {
      /* invalid key */
    }
  }
  const validUrl = /^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url);
  return {
    configured: validUrl && safeKey,
    url: validUrl ? url : "",
    publishableKey: safeKey ? key : "",
  };
}
module.exports = { publicConfig };
