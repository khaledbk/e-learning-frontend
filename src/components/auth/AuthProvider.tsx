"use client";

import {
  type ParentSession,
  type CreateParentAccountInput,
  type LoginParentInput
} from "@e-learning/types";
import {
  createContext,
  startTransition,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren
} from "react";
import { useApolloClient } from "@apollo/client/react";
import {
  CURRENT_PARENT_SESSION_QUERY,
  LOGIN_PARENT_MUTATION,
  LOGOUT_PARENT_MUTATION,
  REGISTER_PARENT_MUTATION
} from "@/lib/auth-operations";

type AuthStatus = "loading" | "ready";

export interface AuthContextValue {
  session: ParentSession | null;
  status: AuthStatus;
  registerParent: (input: CreateParentAccountInput) => Promise<ParentSession>;
  loginParent: (input: LoginParentInput) => Promise<ParentSession>;
  logoutParent: () => Promise<void>;
}

const defaultAuthContextValue: AuthContextValue = {
  session: null,
  status: "loading",
  registerParent: async () => {
    throw new Error("AuthProvider is missing");
  },
  loginParent: async () => {
    throw new Error("AuthProvider is missing");
  },
  logoutParent: async () => {
    throw new Error("AuthProvider is missing");
  }
};

export const AuthContext = createContext<AuthContextValue>(
  defaultAuthContextValue
);

interface SessionQueryResponse {
  currentParentSession: ParentSession | null;
}

interface RegisterMutationResponse {
  registerParent: ParentSession;
}

interface LoginMutationResponse {
  loginParent: ParentSession;
}

interface LogoutMutationResponse {
  logoutParent: {
    success: boolean;
  };
}

export function AuthProvider({ children }: PropsWithChildren) {
  const client = useApolloClient();
  const [session, setSession] = useState<ParentSession | null>(null);
  const [status, setStatus] = useState<AuthStatus>("loading");

  useEffect(() => {
    let active = true;

    client
      .query<SessionQueryResponse>({
        query: CURRENT_PARENT_SESSION_QUERY,
        fetchPolicy: "network-only"
      })
      .then(({ data }) => {
        if (!active) {
          return;
        }

        startTransition(() => {
          setSession(data?.currentParentSession ?? null);
          setStatus("ready");
        });
      })
      .catch(() => {
        if (!active) {
          return;
        }

        startTransition(() => {
          setSession(null);
          setStatus("ready");
        });
      });

    return () => {
      active = false;
    };
  }, [client]);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      status,
      registerParent: async (input) => {
        const { data } = await client.mutate<RegisterMutationResponse>({
          mutation: REGISTER_PARENT_MUTATION,
          variables: { input }
        });

        if (!data?.registerParent) {
          throw new Error("Signup failed");
        }

        startTransition(() => {
          setSession(data.registerParent);
          setStatus("ready");
        });

        return data.registerParent;
      },
      loginParent: async (input) => {
        const { data } = await client.mutate<LoginMutationResponse>({
          mutation: LOGIN_PARENT_MUTATION,
          variables: { input }
        });

        if (!data?.loginParent) {
          throw new Error("Login failed");
        }

        startTransition(() => {
          setSession(data.loginParent);
          setStatus("ready");
        });

        return data.loginParent;
      },
      logoutParent: async () => {
        await client.mutate<LogoutMutationResponse>({
          mutation: LOGOUT_PARENT_MUTATION
        });

        startTransition(() => {
          setSession(null);
          setStatus("ready");
        });

        await client.clearStore();
      }
    }),
    [client, session, status]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  return useContext(AuthContext);
}
