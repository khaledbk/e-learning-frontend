export type AppLang = "fr" | "en";

export function isAppLang(value: string): value is AppLang {
  return value === "fr" || value === "en";
}

export function getLangFromPathname(pathname: string | null): AppLang {
  if (!pathname) {
    return "fr";
  }

  const [, maybeLang] = pathname.split("/");
  const candidate = maybeLang ?? "";

  if (isAppLang(candidate)) {
    return candidate;
  }

  return "fr";
}

export const authCopy = {
  fr: {
    signupTitle: "Créer votre compte",
    signupSubtitle:
      "Préparez le parcours d'apprentissage de votre famille en quelques minutes.",
    loginTitle: "Bon retour",
    loginSubtitle:
      "Connectez-vous pour reprendre vos examens personnalisés et votre espace parent.",
    createAccount: "Create account",
    signIn: "Sign in",
    email: "Email",
    firstName: "First name",
    lastName: "Last name",
    password: "Password",
    confirmPassword: "Confirm password",
    region: "Region",
    languagePreference: "Language preference",
    numberOfStudents: "Number of students",
    studentName: "Student name",
    ageGrade: "Age grade",
    acceptTerms: "I accept the terms",
    sessionLoading: "Restoring your session...",
    redirecting: "Redirecting to login...",
    headerKicker: "Espace parent",
    learningTitle: "Learning",
    accountTitle: "Account",
    logout: "Logout",
    login: "Login",
    signup: "Signup"
  },
  en: {
    signupTitle: "Create your account",
    signupSubtitle:
      "Set up your family's learning space and start creating personalized exams quickly.",
    loginTitle: "Welcome back",
    loginSubtitle:
      "Sign in to continue from your learning dashboard and parent account.",
    createAccount: "Create account",
    signIn: "Sign in",
    email: "Email",
    firstName: "First name",
    lastName: "Last name",
    password: "Password",
    confirmPassword: "Confirm password",
    region: "Region",
    languagePreference: "Language preference",
    numberOfStudents: "Number of students",
    studentName: "Student name",
    ageGrade: "Age grade",
    acceptTerms: "I accept the terms",
    sessionLoading: "Restoring your session...",
    redirecting: "Redirecting to login...",
    headerKicker: "Parent space",
    learningTitle: "Learning",
    accountTitle: "Account",
    logout: "Logout",
    login: "Login",
    signup: "Signup"
  }
} as const;
