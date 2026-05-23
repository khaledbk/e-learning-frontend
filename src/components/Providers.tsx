"use client";

import type { PropsWithChildren } from "react";
import { ApolloProvider } from "@apollo/client/react";
import { client } from "@/lib/apollo-client";
import { Providers as DesignProviders } from "@/design-system";
import { AuthProvider } from "@/components/auth/AuthProvider";

export default function Providers({ children }: PropsWithChildren) {
  return (
    <ApolloProvider client={client}>
      <DesignProviders>
        <AuthProvider>{children}</AuthProvider>
      </DesignProviders>
    </ApolloProvider>
  );
}
