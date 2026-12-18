// vite.config.ts
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { getBuildInfo } from "./scripts/build-info.ts";

// Version, commit and context for the footer, also served at /version.json.
const buildInfo = getBuildInfo();

function versionJsonPlugin(): Plugin {
  return {
    name: "version-json",
    apply: "build",
    generateBundle() {
      this.emitFile({
        type: "asset",
        fileName: "version.json",
        source: `${JSON.stringify(buildInfo, null, 2)}\n`,
      });
    },
  };
}

export default defineConfig({
  define: { __BUILD_INFO__: JSON.stringify(buildInfo) },
  plugins: [versionJsonPlugin(), react(), tailwindcss()],
  // Absolute asset paths: with "./", deep links such as /products/<slug> asked for
  // /products/assets/*.js, got index.html back from the SPA redirect and rendered blank.
  base: "/",
  build: {
    outDir: "dist",
  },
});
