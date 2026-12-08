// @ts-check
const eslint = require("@eslint/js");

module.exports = {
  overrides: [
    {
      files: ["**/*.ts", "**/*.tsx"], // Apply to TypeScript and TSX files
      extends: [
        "eslint:recommended",
        "plugin:@typescript-eslint/recommended",
        "plugin:@typescript-eslint/stylistic", // For stylistic rules
        "plugin:react/recommended", // Adds React-specific linting rules
        "plugin:react-hooks/recommended", // Adds hooks-specific rules
      ],
      parser: "@typescript-eslint/parser", // Use TypeScript parser
      parserOptions: {
        ecmaFeatures: {
          jsx: true, // Enable JSX parsing
        },
        ecmaVersion: 2022, // Support modern syntax
        sourceType: "module",
      },
      rules: {
        // Example rules, adjust to your project's needs
        "react/prop-types": "off", // Disable prop-types enforcement in favor of TypeScript
        "react/react-in-jsx-scope": "off", // Not needed for React 17+
        "@typescript-eslint/no-unused-vars": [
          "warn",
          { argsIgnorePattern: "^_" },
        ],
        "@typescript-eslint/explicit-function-return-type": "off",
        "no-fallthrough": "error",
        "react/jsx-uses-react": "off", // For React 17+
        "react/jsx-uses-vars": "error",
      },
      settings: {
        react: {
          version: "detect", // Automatically detect the React version
        },
      },
    },
  ],
};
