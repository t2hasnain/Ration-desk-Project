"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { fetchCurrentUser, type StaffUser } from "@/app/lib/desk-client";
import { ThemeToggle } from "./theme-toggle";

export function Nav() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<StaffUser | null>(null);
  const isAuthPage = pathname === "/login" || pathname === "/signup";

  useEffect(() => {
    fetchCurrentUser().then(setUser);
  }, [pathname]);

  async function handleSignOut() {
    await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "signout" }),
    });
    setUser(null);
    router.push("/login");
    router.refresh();
  }

  return (
    <header
      style={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "16px",
        paddingBottom: "18px",
        marginBottom: "28px",
        borderBottom: "1px solid var(--border)",
      }}
    >
      <Link href="/" style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        <span
          aria-hidden="true"
          style={{
            width: "20px",
            height: "20px",
            borderRadius: "4px",
            background: "var(--text)",
            display: "inline-block",
          }}
        />
        <span>
          <strong style={{ display: "block", fontSize: "1.05rem", lineHeight: 1.1 }}>
            Ration Desk
          </strong>
          <span style={{ fontSize: "0.75rem", color: "var(--muted)" }}>
            Karachi Welfare Desk
          </span>
        </span>
      </Link>

      <nav
        aria-label="Main navigation"
        style={{ display: "flex", alignItems: "center", gap: "16px", flexWrap: "wrap" }}
      >
        {!isAuthPage && (
          <>
            <Link href="/families">Families</Link>
            <Link href="/stock">Stock</Link>
            <Link href="/distribute">Distribute</Link>
            <Link href="/report">Report</Link>
          </>
        )}

        {user && (
          <span style={{ fontSize: "0.82rem", color: "var(--muted)" }}>
            {user.email} (<strong>{user.role === "supervisor" ? "Supervisor" : "Volunteer"}</strong>)
          </span>
        )}

        {user && (
          <button type="button" className="btn-outline" onClick={handleSignOut}>
            Sign out
          </button>
        )}

        <ThemeToggle />
      </nav>
    </header>
  );
}
