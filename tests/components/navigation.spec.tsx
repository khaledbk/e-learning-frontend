import { render, screen } from "@testing-library/react";
import Navigation from "@/components/Navigation";

describe("Navigation", () => {
  it("renders the application heading", () => {
    render(<Navigation />);
    expect(screen.getByText("E-Learning")).toBeInTheDocument();
  });

  it("renders the login action", () => {
    render(<Navigation />);
    expect(screen.getByRole("button", { name: /login/i })).toBeInTheDocument();
  });
});
