import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Fichiers ignorés (reprend les valeurs par défaut d'eslint-config-next).
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
  {
    rules: {
      // Apostrophes non échappées dans le JSX : sans risque et très fréquentes en français.
      "react/no-unescaped-entities": "off",
    },
  },
]);

export default eslintConfig;
