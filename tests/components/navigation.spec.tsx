import { render, screen } from "@testing-library/react";
import {
  AuthContext,
  type AuthContextValue,
} from "@/components/auth/AuthProvider";
import Navigation from "@/components/Navigation";
import { LanguagePreference, Region, email, parentId } from "@e-learning/types";

jest.mock("next/navigation", () => ({
  usePathname: () => "/fr/signup",
  useRouter: () => ({
    push: jest.fn(),
  }),
}));

const unauthenticatedContext: AuthContextValue = {
  session: null,
  status: "ready",
  registerParent: jest.fn(),
  loginParent: jest.fn(),
  logoutParent: jest.fn(),
};

describe("Navigation", () => {
  it("renders the application heading", () => {
    render(
      <AuthContext.Provider value={unauthenticatedContext}>
        <Navigation />
      </AuthContext.Provider>,
    );
    expect(screen.getByText("E-Learning")).toBeInTheDocument();
  });

  it("renders the public login action when anonymous", () => {
    render(
      <AuthContext.Provider value={unauthenticatedContext}>
        <Navigation />
      </AuthContext.Provider>,
    );

    expect(
      screen.getByRole("link", { name: /connexion/i }),
    ).toBeInTheDocument();
  });

  it("renders the parent name when authenticated", () => {
    render(
      <AuthContext.Provider
        value={{
          ...unauthenticatedContext,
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
        }}
      >
        <Navigation />
      </AuthContext.Provider>,
    );

    expect(screen.getByRole("button", { name: /ariane/i })).toBeInTheDocument();
  });
});
