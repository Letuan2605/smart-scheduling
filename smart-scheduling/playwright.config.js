import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  timeout: 60000,
  workers: 1,
  reporter: [["list"]],
  use: { baseURL: "http://localhost:5173", viewport: { width: 1366, height: 850 }, launchOptions: { slowMo: 150 } },
});
