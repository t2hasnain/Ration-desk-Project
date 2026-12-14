"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "signin", email, password }),
      });
      const data = await res.json();
      if (!data.ok) {
        setError(data.error || "Sign in failed.");
        return;
      }
      router.push("/families");
      router.refresh();
    } catch {
      setError("Could not sign in. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ maxWidth: "440px", margin: "24px auto 0" }}>
      <h1 style={{ marginTop: 0, marginBottom: "8px" }}>Sign in</h1>
      <p style={{ color: "var(--muted)", marginTop: 0, marginBottom: "24px" }}>
        Sign in with your welfare desk staff account to access Ration Desk.
      </p>

      <section className="card">
        {error && (
          <div className="banner-error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: "grid", gap: "16px" }}>
          <label>
            <span style={{ display: "block", marginBottom: "6px", fontWeight: 500 }}>
              Email
            </span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="volunteer@rationdesk.org"
              autoComplete="email"
              required
            />
          </label>

          <label>
            <span style={{ display: "block", marginBottom: "6px", fontWeight: 500 }}>
              Password
            </span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </label>

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p style={{ marginTop: "16px", marginBottom: 0, fontSize: "0.9rem", color: "var(--muted)" }}>
          Need a staff account?{" "}
          <Link href="/signup" style={{ textDecoration: "underline", color: "var(--text)" }}>
            Sign up
          </Link>
        </p>
      </section>
    </main>
  );
}
