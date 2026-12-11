import { defineConfig } from "@playwright/test";
import { fileURLToPath } from "node:url";
export default defineConfig({
  testDir: "./tests/browser", workers: 1, timeout: 20000,
  use: { baseURL: "http://127.0.0.1:5100", screenshot: "only-on-failure" },
  webServer: { command: "node backend/server.js", cwd: fileURLToPath(new URL(".", import.meta.url)), port: 5100, reuseExistingServer: false, env: { PORT: "5100" } },
});
