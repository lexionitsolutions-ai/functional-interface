import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests/browser",
  workers: 1,
  retries: 0,
  use: {
    baseURL: "http://127.0.0.1:5100",
    browserName: "chromium",
    screenshot: "only-on-failure",
  },
  webServer: {
    command: "node backend/server.js",
    port: 5100,
    reuseExistingServer: false,
    env: {
      PORT: "5100",
      SUPABASE_URL: "https://browser-test.supabase.co",
      SUPABASE_PUBLISHABLE_KEY: "sb_publishable_browser_test",
    },
  },
});
