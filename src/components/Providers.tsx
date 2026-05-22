"use client";

import type { PropsWithChildren } from "react";
import { ApolloProvider } from "@apollo/client/react";
import { config as gluestackConfig } from "@gluestack-ui/config";
import { GluestackUIProvider } from "@gluestack-ui/themed/build/components/Provider";
import { client } from "@/lib/apollo-client";

export default function Providers({ children }: PropsWithChildren) {
  return (
    <ApolloProvider client={client}>
      <GluestackUIProvider config={gluestackConfig}>
        {children}
      </GluestackUIProvider>
    </ApolloProvider>
  );
}
