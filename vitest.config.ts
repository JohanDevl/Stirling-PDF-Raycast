import { resolve } from "node:path";
import { defineConfig } from "vitest/config";

// Tests live outside extension/ so the Store package only ships the extension.
// @raycast/api has no runtime code, so it points to a stub that tests mock.
export default defineConfig({
  resolve: {
    alias: { "@raycast/api": resolve(__dirname, "test/raycast-api-stub.ts") },
  },
});
