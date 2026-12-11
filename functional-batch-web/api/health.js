module.exports = (_req, res) => {
  const configured = require("../backend/config").publicConfig().configured;
  res
    .status(configured ? 200 : 503)
    .json({ status: configured ? "ok" : "configuration_required" });
};
