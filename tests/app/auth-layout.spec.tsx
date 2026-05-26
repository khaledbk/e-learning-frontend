import { render, screen } from "@testing-library/react";
import AuthLayout from "@/app/[lang]/(auth)/layout";

describe("AuthLayout", () => {
  it("renders client-facing parent access framing", () => {
    render(
      <AuthLayout params={{ lang: "en" }}>
        <div>Auth content</div>
      </AuthLayout>,
    );

    expect(screen.getByText("Parent access")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        name: "Open one secure learning space for every family.",
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("Quebec-ready setup")).toBeInTheDocument();
    expect(screen.getByText("Auth content")).toBeInTheDocument();
  });
});
