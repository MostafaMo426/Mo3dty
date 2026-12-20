import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import layerBoundaries from "./eslint-rules/layer-boundaries.mjs";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Vendored agent skills are not application code:
    ".agents/**",
  ]),
  {
    files: ["src/**/*.{ts,tsx,mts,cts,js,jsx}"],
    plugins: { "layer-boundaries": layerBoundaries },
    rules: { "layer-boundaries/boundaries": "error" },
  },
]);

export default eslintConfig;
