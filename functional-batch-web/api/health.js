const { publicConfig } = require("../backend/config");
module.exports = function handler(_req, res) {
  const configured = publicConfig().configured;
  res.setHeader("Cache-Control", "no-store");
  res.status(configured ? 200 : 503).json({ status: configured ? "ok" : "configuration_required", database: "supabase" });
};
