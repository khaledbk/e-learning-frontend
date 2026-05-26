import { fireEvent, render, screen } from "@testing-library/react";
import { AuthenticatedHeader } from "@/components/auth/AuthenticatedHeader";

describe("AuthenticatedHeader", () => {
  it("shows the parent name, closes on outside click, and dismisses after menu actions", () => {
    const onLogout = jest.fn<Promise<void>, []>().mockResolvedValue();

    render(
      <AuthenticatedHeader lang="fr" firstName="Ariane" onLogout={onLogout} />,
    );

    fireEvent.click(screen.getByRole("button", { name: /ariane/i }));

    expect(
      screen.getByRole("menuitem", { name: /apprentissage/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("menuitem", { name: /compte/i }),
    ).toBeInTheDocument();

    fireEvent.mouseDown(document.body);
    expect(
      screen.queryByRole("menuitem", { name: /apprentissage/i }),
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /ariane/i }));
    fireEvent.click(screen.getByRole("menuitem", { name: /compte/i }));
    expect(
      screen.queryByRole("menuitem", { name: /apprentissage/i }),
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /ariane/i }));
    fireEvent.click(screen.getByRole("menuitem", { name: /déconnexion/i }));
    expect(onLogout).toHaveBeenCalled();
    expect(
      screen.queryByRole("menuitem", { name: /apprentissage/i }),
    ).not.toBeInTheDocument();
  });
});
