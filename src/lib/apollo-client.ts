import { ApolloClient, HttpLink, InMemoryCache, from } from "@apollo/client";
import { setContext } from "@apollo/client/link/context";
import { getCorrelationId } from "@/lib/correlation-id";

const httpLink = new HttpLink({
  uri:
    process.env.NEXT_PUBLIC_GRAPHQL_ENDPOINT ?? "http://localhost:3000/graphql",
  credentials: "include",
});

const correlationIdLink = setContext((_, context) => ({
  headers: {
    ...context.headers,
    "x-correlation-id": getCorrelationId(),
  },
}));

export const client = new ApolloClient({
  cache: new InMemoryCache(),
  link: from([correlationIdLink, httpLink]),
  ssrMode: typeof window === "undefined",
});
