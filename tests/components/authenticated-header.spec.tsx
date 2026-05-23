import { fireEvent, render, screen } from "@testing-library/react";
import { AuthenticatedHeader } from "@/components/auth/AuthenticatedHeader";

describe("AuthenticatedHeader", () => {
  it("shows the parent name and menu actions", () => {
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

    fireEvent.click(screen.getByRole("menuitem", { name: /déconnexion/i }));
    expect(onLogout).toHaveBeenCalled();
  });
});
