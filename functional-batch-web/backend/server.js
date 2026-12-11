const path = require("node:path");
const fs = require("node:fs");
const express = require("express");
const helmet = require("helmet");
for (const file of [
  path.join(__dirname, "../.env"),
  path.join(__dirname, ".env"),
]) {
  if (fs.existsSync(file)) process.loadEnvFile(file);
}
const { publicConfig } = require("./config");
const app = express();
app.disable("x-powered-by");
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "https://www.youtube.com", "https://s.ytimg.com"],
        connectSrc: ["'self'", "https://*.supabase.co", "wss://*.supabase.co"],
        frameSrc: [
          "https://www.youtube.com",
          "https://www.youtube-nocookie.com",
        ],
        imgSrc: ["'self'", "data:", "https://i.ytimg.com"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        upgradeInsecureRequests:
          process.env.NODE_ENV === "production" ? [] : null,
      },
    },
    crossOriginEmbedderPolicy: false,
  }),
);
app.get("/api/config", (_req, res) => {
  res.set("Cache-Control", "no-store");
  const config = publicConfig();
  res.status(config.configured ? 200 : 503).json(config);
});
app.get("/api/health", (_req, res) => {
  const configured = publicConfig().configured;
  res
    .status(configured ? 200 : 503)
    .json({ status: configured ? "ok" : "configuration_required" });
});
app.use("/api", (_req, res) =>
  res.status(404).json({ message: "Endpoint not found" }),
);
const dist = path.join(__dirname, "../dist");
app.use(express.static(dist, { dotfiles: "deny", index: "index.html" }));
app.use((_req, res) => res.status(404).send("Page not found"));
if (require.main === module) {
  if (!fs.existsSync(path.join(dist, "index.html")))
    throw new Error("Run npm run build before starting.");
  if (process.env.NODE_ENV === "production" && !publicConfig().configured)
    throw new Error("Configure SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY.");
  const server = app.listen(process.env.PORT || 5000, () =>
    console.log(
      `Functional Batch listening on port ${process.env.PORT || 5000}`,
    ),
  );
  for (const signal of ["SIGTERM", "SIGINT"])
    process.on(signal, () => {
      server.close(() => process.exit(0));
      setTimeout(() => process.exit(1), 10000).unref();
    });
}
module.exports = app;
