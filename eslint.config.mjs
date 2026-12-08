import nextVitals from "eslint-config-next/core-web-vitals";

/** @type {import("eslint").Linter.Config[]} */
const config = [
  ...nextVitals,
  {
    ignores: [".next/**", "out/**", "build/**", "node_modules/**", "coverage/**"]
  },
  {
    // Legacy patterns already present in the app; keep visible as warnings in CI
    rules: {
      "@next/next/no-html-link-for-pages": "warn",
      "@next/next/no-img-element": "warn",
      "react/no-unescaped-entities": "warn",
      "react-hooks/set-state-in-effect": "warn",
      "import/no-anonymous-default-export": "warn"
    }
  }
];

export default config;
