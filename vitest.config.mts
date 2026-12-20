import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: {
    // Makes the "@/..." import alias from tsconfig.json work in tests.
    tsconfigPaths: true,
  },
  test: {
    // A simulated browser page, so components can render inside Node.
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    // Unit tests only; browser (Playwright) tests live outside src/.
    include: ["src/**/*.test.{ts,tsx}"],
  },
});
