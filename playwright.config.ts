import { defineConfig, devices } from "@playwright/test";

// Charge .env.local (DATABASE_URI, identifiants SEED_*) pour les tests et le serveur web.
// Facultatif : sans identifiants, les tests concernés sont ignorés.
try {
  process.loadEnvFile(".env.local");
} catch {
  /* .env.local absent */
}

export default defineConfig({
  testDir: "./e2e",
  timeout: 150_000,
  expect: { timeout: 20_000 },
  fullyParallel: false,
  workers: 1,
  // Une relance pour absorber les erreurs réseau ponctuelles pendant la compilation à la demande.
  retries: 1,
  reporter: [["list"]],
  use: {
    baseURL: "http://localhost:3000",
    trace: "off",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  // Réutilise le dev server s'il tourne déjà, sinon le démarre.
  webServer: {
    command: "npm run dev",
    url: "http://localhost:3000",
    reuseExistingServer: true,
    timeout: 240_000, // la première compilation de l'administration peut être longue
  },
});
