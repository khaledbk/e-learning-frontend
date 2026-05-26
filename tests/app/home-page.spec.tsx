import { render, screen } from "@testing-library/react";
import HomePage from "@/app/page";

describe("HomePage", () => {
  it("renders client-facing landing copy inside a viewport-locked shell", () => {
    const { container } = render(<HomePage />);

    expect(
      screen.getByRole("heading", {
        name: "A secure parent portal for Quebec families.",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Launch parent onboarding" }),
    ).toHaveAttribute("href", "/fr/signup");
    expect(screen.queryByText(/Sprint/i)).not.toBeInTheDocument();

    expect(container.querySelector("section")).toHaveClass(
      "h-[calc(100dvh-88px)]",
      "overflow-hidden",
    );
  });
});
