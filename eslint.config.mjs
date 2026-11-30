import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Architecture boundary (CLAUDE.md, "Prime directive"): src/server/ is the
  // code that moves to a separate backend (NestJS) if the app is ever split.
  // That backend has no Next.js and no React, so nothing in src/server/ may
  // import them -- otherwise the move turns into a rewrite. Without this
  // rule the boundary held only because everyone was careful; now `eslint`
  // fails the moment such an import is written.
  // ("server-only" is a separate npm package, not Next.js, so it stays allowed.)
  {
    files: ["src/server/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["next", "next/*"],
              message:
                "src/server must not use Next.js -- it moves to a separate backend one day. Read cookies/headers in app/ or an action, and pass values in.",
            },
            {
              group: ["react", "react/*", "react-dom", "react-dom/*"],
              message: "src/server must not use React -- server logic stays framework-free.",
            },
          ],
        },
      ],
    },
  },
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
