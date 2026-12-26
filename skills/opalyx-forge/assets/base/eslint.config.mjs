import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import boundaries from "eslint-plugin-boundaries";
import jsxA11y from "eslint-plugin-jsx-a11y";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", ".claude/**", "graphify-out/**"]),
  {
    // O plugin jsx-a11y já vem registrado pelo eslint-config-next; aqui só as regras.
    name: "plataforma/jsx-a11y",
    files: ["app/**/*.{jsx,tsx}", "src/ui/**/*.{jsx,tsx}"],
    rules: { ...jsxA11y.flatConfigs.recommended.rules },
  },
  {
    name: "plataforma/boundaries",
    files: ["app/**/*.{js,jsx,ts,tsx}", "src/**/*.{js,jsx,ts,tsx}"],
    plugins: { boundaries },
    settings: {
      "import/resolver": { typescript: { project: "./tsconfig.json", alwaysTryTypes: true } },
      "boundaries/elements": [
        { type: "module", pattern: "src/modules/*", capture: ["moduleName"] },
        { type: "integrations", pattern: "src/integrations/*", capture: ["integrationName"] },
        { type: "lib", pattern: "src/lib" },
        { type: "ui", pattern: "src/ui" },
        { type: "app", pattern: "app" },
      ],
    },
    rules: {
      "boundaries/dependencies": [
        "error",
        {
          default: "disallow",
          message:
            "Import viola as fronteiras ({{ from.element.type }} → {{ to.element.type }}). Módulos só expõem o próprio index.ts; veja eslint.config.mjs.",
          policies: [
            { from: { element: { type: "app" } }, allow: { to: { element: { types: { anyOf: ["lib", "ui"] } } } } },
            { from: { element: { type: "app" } }, allow: { to: { element: { type: "module", fileInternalPath: "index.ts" } } } },
            { from: { element: { type: "module" } }, allow: { to: { element: { types: { anyOf: ["lib", "ui"] } } } } },
            { from: { element: { type: "module" } }, allow: { to: { element: { type: "module", fileInternalPath: "index.ts" } } } },
            { from: { element: { type: "module" } }, allow: { to: { element: { type: "integrations" } } } },
            { from: { element: { type: "ui" } }, allow: { to: { element: { type: "lib" } } } },
            { from: { element: { type: "integrations" } }, allow: { to: { element: { type: "lib" } } } },
          ],
        },
      ],
    },
  },
]);

export default eslintConfig;
