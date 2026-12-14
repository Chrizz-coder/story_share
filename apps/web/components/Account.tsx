"use client";
import { getProviders, signIn, signOut, useSession } from "next-auth/react";
import { useEffect, useState } from "react";

export default function Account({ before }: { before?: () => void }) {
  const { data, status } = useSession();
  const [providers, set] = useState<string[]>();
  const [error, fail] = useState("");
  useEffect(() => {
    if (status === "unauthenticated")
      getProviders()
        .then((list) => set(Object.keys(list || {})))
        .catch(() => set([]));
  }, [status]);
  async function login(id: string) {
    try {
      before?.();
      const res = await signIn(id, {
        callbackUrl: location.href,
        redirect: id !== "credentials",
      });
      if (res?.error) throw Error();
    } catch {
      fail("Sign-in failed. Try again with cookies and tab storage enabled.");
    }
  }
  if (data)
    return (
      <div className="row">
        <span>{data.user?.name || "Creator"}</span>
        <button onClick={() => signOut({ callbackUrl: "/" })}>Sign out</button>
      </div>
    );
  if (!providers) return <p role="status">Checking sign-in…</p>;
  return (
    <div className="stack">
      <p>Sign in to save, publish and manage your stories.</p>
      {providers.map((id) => (
        <button className="btn" key={id} onClick={() => login(id)}>
          {id === "credentials"
            ? "Start local test session"
            : "Continue with Google"}
        </button>
      ))}
      {providers.includes("credentials") && (
        <p>
          Local test only. Signing out ends access to this temporary account.
        </p>
      )}
      {!providers.length && (
        <p>Sign-in is unavailable. Please try again later.</p>
      )}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
