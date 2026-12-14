import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";
import simpleImportSort from "eslint-plugin-simple-import-sort";
import tseslint from "typescript-eslint";

const sideEffectImportPrefix = "\\u0000";
const typeImportSuffix = "\\u0000?";
const stylesheet = "\\.css$";

const importGroups = [
  [`^${sideEffectImportPrefix}(?!.*${stylesheet})`],
  [`^node:`],
  [`^(react|react-dom|next)(/.*)?${typeImportSuffix}$`],
  ["^@?\\w"],
  ["^@/"],
  [`^${sideEffectImportPrefix}.+${stylesheet}`],
];

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  ...tseslint.configs.recommendedTypeCheckedOnly,
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    plugins: {
      "simple-import-sort": simpleImportSort,
    },
    rules: {
      "@typescript-eslint/consistent-type-imports": "error",
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              regex: "^\\.{1,2}/",
              message: "Use the @/ alias instead of a relative path.",
            },
          ],
        },
      ],
      "simple-import-sort/imports": ["error", { groups: importGroups }],
      "simple-import-sort/exports": "error",
    },
  },
  {
    files: ["**/*.{js,mjs,cjs}"],
    extends: [tseslint.configs.disableTypeChecked],
  },
  prettier,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "coverage/**",
    "src/lib/api/schema.d.ts",
    "next-env.d.ts",
  ]),
]);
