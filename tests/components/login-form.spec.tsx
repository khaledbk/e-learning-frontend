import { fireEvent, render, screen } from "@testing-library/react";
import LoginForm from "@/app/[lang]/(auth)/login/components/LoginForm";

describe("LoginForm", () => {
  it("submits the expected payload", async () => {
    const onSubmit = jest.fn<Promise<void>, [unknown]>().mockResolvedValue();

    render(
      <LoginForm
        lang="en"
        onSubmit={onSubmit}
      />
    );

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: "login@example.com" }
    });
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: "Password123" }
    });
    fireEvent.click(screen.getByRole("button", { name: /sign in/i }));

    expect(onSubmit).toHaveBeenCalledWith({
      email: "login@example.com",
      password: "Password123"
    });
  });
});
