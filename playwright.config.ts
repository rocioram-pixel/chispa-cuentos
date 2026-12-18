import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "tests/e2e",
  outputDir: "test-results",
  use: {
    baseURL: "http://localhost:3100",
    ...devices["Pixel 7"],
    // En el contenedor de desarrollo se usa el Chrome del sistema (PW_CHROME=/usr/bin/google-chrome).
    launchOptions: process.env.PW_CHROME ? { executablePath: process.env.PW_CHROME } : {},
  },
  webServer: { command: "npm run build && npx next start -p 3100", url: "http://localhost:3100", timeout: 240_000, reuseExistingServer: true },
});
