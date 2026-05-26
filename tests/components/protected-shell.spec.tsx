import { render, screen, waitFor } from "@testing-library/react";
import { LanguagePreference, Region, email, parentId } from "@e-learning/types";
import {
  AuthContext,
  type AuthContextValue,
} from "@/components/auth/AuthProvider";
import { ProtectedShell } from "@/components/auth/ProtectedShell";

const replace = jest.fn();

jest.mock("next/navigation", () => ({
  useRouter: () => ({
    replace,
  }),
  usePathname: () => "/fr/learning",
}));

const authenticatedValue: AuthContextValue = {
  session: {
    isAuthenticated: true,
    studentCount: 1,
    students: [
      {
        studentId: "student-123",
        name: "Camille",
        dob: new Date("2016-09-01"),
        grade: 4,
      },
    ],
    parent: {
      parentId: parentId("018f77f7-b5de-79ce-95d5-1c7a34d59654"),
      email: email("parent@example.com"),
      firstName: "Ariane",
      lastName: "Tremblay",
      region: Region.QC,
      languagePreference: LanguagePreference.FR,
    },
  },
  status: "ready",
  registerParent: jest.fn(),
  loginParent: jest.fn(),
  logoutParent: jest.fn(),
};

function renderWithAuth(value: AuthContextValue) {
  return render(
    <AuthContext.Provider value={value}>
      <ProtectedShell lang="fr">
        <div>Protected learning page</div>
      </ProtectedShell>
    </AuthContext.Provider>,
  );
}

describe("ProtectedShell", () => {
  beforeEach(() => {
    replace.mockReset();
  });

  it("renders a loading state while the session is restoring", () => {
    renderWithAuth({
      ...authenticatedValue,
      session: null,
      status: "loading",
    });

    expect(
      screen.getByText(/restauration de votre session/i),
    ).toBeInTheDocument();
  });

  it("redirects anonymous visitors to login", async () => {
    renderWithAuth({
      ...authenticatedValue,
      session: null,
      status: "ready",
    });

    expect(
      screen.getByText(/redirection vers la connexion/i),
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(replace).toHaveBeenCalledWith("/fr/login");
    });
  });

  it("renders children for authenticated parents", () => {
    renderWithAuth(authenticatedValue);

    expect(screen.getByText("Protected learning page")).toBeInTheDocument();
  });
});
