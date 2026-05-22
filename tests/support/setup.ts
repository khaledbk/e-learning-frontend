import "@testing-library/jest-dom";
import React from "react";

jest.mock("@gluestack-ui/config", () => ({
  config: {}
}));

jest.mock("@gluestack-ui/themed/build/components/Provider", () => ({
  GluestackUIProvider: ({
    children
  }: {
    children: React.ReactNode;
    config?: unknown;
  }) => React.createElement(React.Fragment, null, children)
}));
