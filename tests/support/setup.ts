import "@testing-library/jest-dom";
import React from "react";

jest.mock("@gluestack-ui/config", () => ({
  config: {}
}));

jest.mock("@gluestack-style/react", () => ({
  createConfig: (value: unknown) => value
}));

jest.mock("@gluestack-ui/themed", () => ({
  GluestackUIProvider: ({ children }: { children: React.ReactNode }) =>
    React.createElement(React.Fragment, null, children)
}));

jest.mock("@gluestack-ui/themed/build/components/Provider", () => ({
  GluestackUIProvider: ({
    children
  }: {
    children: React.ReactNode;
    config?: unknown;
  }) => React.createElement(React.Fragment, null, children)
}));

jest.mock("next-themes", () => ({
  ThemeProvider: ({ children }: { children: React.ReactNode }) =>
    React.createElement(React.Fragment, null, children),
  useTheme: () => ({
    resolvedTheme: "light",
    theme: "light",
    setTheme: jest.fn()
  })
}));

jest.mock("next/font/google", () => ({
  Inter: () => ({
    variable: "font-inter"
  }),
  Poppins: () => ({
    variable: "font-poppins"
  })
}));
