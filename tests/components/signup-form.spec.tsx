import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import SignupForm from "@/app/[lang]/(auth)/signup/components/SignupForm";

describe("SignupForm", () => {
  it("uses a six-grade select for each student entry", () => {
    const onSubmit = jest.fn<Promise<void>, [unknown]>().mockResolvedValue();

    render(<SignupForm lang="fr" onSubmit={onSubmit} />);

    expect(
      screen.getByRole("heading", { name: /ouvrir le compte familial/i }),
    ).toBeInTheDocument();

    const gradeField = screen.getByLabelText(
      /niveau scolaire/i,
    ) as HTMLSelectElement;

    expect(gradeField.tagName).toBe("SELECT");
    expect(gradeField.options).toHaveLength(6);
  });

  it("submits student grade in the signup payload", async () => {
    const onSubmit = jest.fn<Promise<void>, [unknown]>().mockResolvedValue();

    render(<SignupForm lang="fr" onSubmit={onSubmit} />);

    fireEvent.change(screen.getByLabelText(/courriel/i), {
      target: { value: "parent@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/prénom/i), {
      target: { value: "Ariane" },
    });
    fireEvent.change(screen.getByLabelText(/^nom$/i), {
      target: { value: "Tremblay" },
    });
    fireEvent.change(screen.getByLabelText(/^mot de passe$/i), {
      target: { value: "Password123" },
    });
    fireEvent.change(screen.getByLabelText(/confirmer le mot de passe/i), {
      target: { value: "Password123" },
    });
    fireEvent.change(screen.getByLabelText(/nom de l'élève 1/i), {
      target: { value: "Camille" },
    });
    fireEvent.change(screen.getByLabelText(/niveau scolaire/i), {
      target: { value: "4" },
    });
    fireEvent.click(screen.getByLabelText(/j'accepte les conditions/i));
    fireEvent.click(
      screen.getByRole("button", { name: /créer le compte familial/i }),
    );

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          students: [{ name: "Camille", grade: 4 }],
        }),
      );
    });
  });

  it("blocks submission when zero students are entered with French field labels", async () => {
    const onSubmit = jest.fn<Promise<void>, [unknown]>().mockResolvedValue();

    render(<SignupForm lang="fr" onSubmit={onSubmit} />);

    expect(screen.queryByText(/^1 student$/i)).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/courriel/i), {
      target: { value: "parent@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/prénom/i), {
      target: { value: "Ariane" },
    });
    fireEvent.change(screen.getByLabelText(/^nom$/i), {
      target: { value: "Tremblay" },
    });
    fireEvent.change(screen.getByLabelText(/^mot de passe$/i), {
      target: { value: "Password123" },
    });
    fireEvent.change(screen.getByLabelText(/confirmer le mot de passe/i), {
      target: { value: "Password123" },
    });
    fireEvent.change(screen.getByLabelText(/nombre d'élèves/i), {
      target: { value: "0" },
    });
    fireEvent.click(screen.getByLabelText(/j'accepte les conditions/i));
    fireEvent.click(
      screen.getByRole("button", { name: /créer le compte familial/i }),
    );

    expect(onSubmit).not.toHaveBeenCalled();
    expect(
      await screen.findByText(/au moins un élève est requis/i),
    ).toBeInTheDocument();
  });
});
