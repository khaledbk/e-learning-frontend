const nextJest = require("next/jest");

const createJestConfig = nextJest({
  dir: "./",
});

const customJestConfig = {
  testEnvironment: "jest-environment-jsdom",
  roots: ["<rootDir>/src", "<rootDir>/tests"],
  setupFilesAfterEnv: ["<rootDir>/tests/support/setup.ts"],
  testMatch: ["<rootDir>/tests/**/*.spec.ts", "<rootDir>/tests/**/*.spec.tsx"],
  transformIgnorePatterns: [
    "/node_modules/(?!(next-intl|use-intl|@formatjs/fast-memoize|@schummar/icu-type-parser|icu-minify|intl-messageformat)/)",
  ],
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
    "^next-intl$": "<rootDir>/tests/support/next-intl-shim.ts",
    "^react-native$": "react-native-web",
  },
};

module.exports = createJestConfig(customJestConfig);
