const fs = require("node:fs");
const path = require("node:path");
for (const file of [path.join(__dirname, "../.env"), path.join(__dirname, ".env")]) {
  if (fs.existsSync(file)) process.loadEnvFile(file);
}
const express = require("express");
const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "1mb" }));
app.all("/api/health", require("../api/health"));
app.all("/api/batches", require("../api/batches"));
app.all("/api/batches/:id", (req, res) => {
  return require("../api/batches/[id]")({ method: req.method, query: { id: req.params.id }, body: req.body }, res);
});
const frontendDir = path.join(__dirname, "..");
for (const file of ["index.html", "app.js", "voice-audio.js", "style.css", "seed-batches.json"]) {
  app.get(`/${file}`, (_req, res) => res.sendFile(path.join(frontendDir, file)));
}
app.use("/assets", express.static(path.join(frontendDir, "assets")));
app.get("/", (_req, res) => res.sendFile(path.join(frontendDir, "index.html")));
app.use((_req, res) => res.status(404).json({ message: "Not found" }));
if (require.main === module) {
  app.listen(process.env.PORT || 5000, () => console.log(`Functional Batch running on port ${process.env.PORT || 5000} with Supabase`));
}
module.exports = app;
