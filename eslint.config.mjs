import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";
import jsxA11y from "eslint-plugin-jsx-a11y";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // The plugin's full recommended accessibility rules, as errors. Next.js
    // registers the plugin but turns on only a few rules, as warnings. Only
    // the rules are taken here: registering the plugin again is an error.
    rules: {
      ...jsxA11y.flatConfigs.recommended.rules,
      // Keep Next.js's extra check that its <Image> component has alt text.
      "jsx-a11y/alt-text": ["error", { elements: ["img"], img: ["Image"] }],
    },
  },
  // After the Next.js configs, so it switches off ESLint formatting rules that clash with Prettier.
  prettier,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
