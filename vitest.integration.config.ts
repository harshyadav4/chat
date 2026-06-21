import { defineConfig } from "vitest/config";
import path from "node:path";

/**
 * Integration tests run against the local Supabase stack (`npm run db:start`).
 * They use the real Postgres + RLS, so they run in a node environment.
 */
export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/integration/**/*.test.ts"],
    setupFiles: ["./tests/integration/setup.ts"],
    testTimeout: 30_000,
    hookTimeout: 30_000,
  },
  resolve: {
    alias: { "@": path.resolve(__dirname, ".") },
  },
});
