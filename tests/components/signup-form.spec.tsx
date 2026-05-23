import { fireEvent, render, screen } from "@testing-library/react";
import SignupForm from "@/app/[lang]/(auth)/signup/components/SignupForm";

describe("SignupForm", () => {
  it("blocks submission when zero students are entered", async () => {
    const onSubmit = jest.fn<Promise<void>, [unknown]>().mockResolvedValue();

    render(
      <SignupForm
        lang="fr"
        onSubmit={onSubmit}
      />
    );

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: "parent@example.com" }
    });
    fireEvent.change(screen.getByLabelText(/first name/i), {
      target: { value: "Ariane" }
    });
    fireEvent.change(screen.getByLabelText(/last name/i), {
      target: { value: "Tremblay" }
    });
    fireEvent.change(screen.getByLabelText(/^password$/i), {
      target: { value: "Password123" }
    });
    fireEvent.change(screen.getByLabelText(/confirm password/i), {
      target: { value: "Password123" }
    });
    fireEvent.change(screen.getByLabelText(/number of students/i), {
      target: { value: "0" }
    });
    fireEvent.click(screen.getByLabelText(/i accept the terms/i));
    fireEvent.click(screen.getByRole("button", { name: /create account/i }));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(
      await screen.findByText(/at least one student is required/i)
    ).toBeInTheDocument();
  });
});
