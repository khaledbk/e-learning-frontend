import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import LoginForm from "@/app/[lang]/(auth)/login/components/LoginForm";

describe("LoginForm", () => {
  it("submits the expected payload with French translations and no parent badge", async () => {
    const onSubmit = jest.fn<Promise<void>, [unknown]>().mockResolvedValue();

    render(<LoginForm lang="fr" onSubmit={onSubmit} />);

    expect(
      screen.getByRole("heading", { name: /retrouvez le portail parent/i }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/espace parent/i)).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/courriel/i), {
      target: { value: "login@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/^mot de passe$/i), {
      target: { value: "Password123" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: /entrer dans le portail/i }),
    );

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({
        email: "login@example.com",
        password: "Password123",
      });
    });
  });
});
