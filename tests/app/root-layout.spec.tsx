import { render, screen } from "@testing-library/react";
import RootLayout from "@/app/layout";

jest.mock("@/components/Providers", () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }) => children
}));

jest.mock("@/components/Navigation", () => ({
  __esModule: true,
  default: () => <div>Navigation mock</div>
}));

describe("RootLayout", () => {
  it("renders children without crashing", () => {
    render(
      <RootLayout>
        <div>Child content</div>
      </RootLayout>
    );

    expect(screen.getByText("Child content")).toBeInTheDocument();
  });
});
