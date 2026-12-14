"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function SignupPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setInfo(null);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "signup", email, password }),
      });
      const data = await res.json();
      if (!data.ok) {
        setError(data.error || "Sign up failed.");
        return;
      }
      if (data.needsConfirmation) {
        setInfo("Account created. Check your email to confirm, then sign in.");
        return;
      }
      router.push("/families");
      router.refresh();
    } catch {
      setError("Could not create account. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ maxWidth: "440px", margin: "24px auto 0" }}>
      <h1 style={{ marginTop: 0, marginBottom: "8px" }}>Sign up</h1>
      <p style={{ color: "var(--muted)", marginTop: 0, marginBottom: "24px" }}>
        Create a volunteer or supervisor account with email and password.
      </p>

      <section className="card">
        {error && (
          <div className="banner-error" role="alert">
            {error}
          </div>
        )}
        {info && (
          <div className="banner-ok" role="status">
            {info}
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
              Password (min 6 characters)
            </span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={6}
              autoComplete="new-password"
              required
            />
          </label>

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p style={{ marginTop: "16px", marginBottom: 0, fontSize: "0.9rem", color: "var(--muted)" }}>
          Already have an account?{" "}
          <Link href="/login" style={{ textDecoration: "underline", color: "var(--text)" }}>
            Sign in
          </Link>
        </p>
      </section>
    </main>
  );
}
