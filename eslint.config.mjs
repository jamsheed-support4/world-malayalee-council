import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // Content is read only through the data layer (src/lib/data/), never imported directly.
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/lib/data/load.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            { group: ["@/content/*", "**/content/*.json"], message: "Use src/lib/data/* instead." },
          ],
        },
      ],
    },
  },
  {
    // A list item without a key, including a <>…</> fragment, fails lint.
    rules: { "react/jsx-key": ["error", { checkFragmentShorthand: true }] },
  },
  globalIgnores([".next/**", "out/**", "next-env.d.ts", "reference/**"]),
]);
