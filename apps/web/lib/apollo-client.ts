/* ─────────────────────────────────────────────────────────────────────
   apollo-client.ts
   SSR-safe Apollo Client for Next.js App Router.

   Rules:
   - Server-side (SSR/RSC): a fresh client per request (no singleton)
   - Client-side:           reuse the singleton so the cache persists
   ───────────────────────────────────────────────────────────────────── */
import { ApolloClient, InMemoryCache, HttpLink } from "@apollo/client";

// The browser uses the signed, same-origin Next.js proxy. Direct server
// requests can only read public data without a signed owner identity.
function getApiUri(): string {
  if (typeof window !== "undefined") return "/api/graphql";
  return (
    process.env.API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://127.0.0.1:4000/graphql"
  );
}

function makeClient() {
  return new ApolloClient({
    link: new HttpLink({ uri: getApiUri() }),
    cache: new InMemoryCache(),
    // Suppress noisy "you are importing from @apollo/client on the server"
    // warning — we handle SSR intentionally.
    defaultOptions: {
      watchQuery: { fetchPolicy: "cache-and-network" },
    },
  });
}

// ── Browser singleton ───────────────────────────────────────────────────────
let browserClient: ApolloClient<unknown> | null = null;

export function getApolloClient() {
  if (typeof window === "undefined") {
    // Always a fresh client on the server (avoid cache leaking between requests)
    return makeClient();
  }
  // Reuse singleton in the browser
  if (!browserClient) {
    browserClient = makeClient();
  }
  return browserClient;
}

// Named export kept for backwards-compatibility with existing imports
export const apolloClient = getApolloClient();
