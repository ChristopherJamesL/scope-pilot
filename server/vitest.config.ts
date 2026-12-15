import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
    clearMocks: true,
    env: {
      NODE_ENV: "test",
      DATABASE_URL:
        "postgresql://scopepilot:scopepilot@localhost:5432/scopepilot_test",
    },
  },
});
