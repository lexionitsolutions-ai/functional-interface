module.exports = (_req, res) => {
  const config = require("../backend/config").publicConfig();
  res.setHeader("Cache-Control", "no-store");
  res.status(config.configured ? 200 : 503).json(config);
};
