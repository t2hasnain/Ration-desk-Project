import Link from "next/link";
import { ThemeToggle } from "./theme-toggle";

export function Nav() {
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
        style={{ display: "flex", alignItems: "center", gap: "18px", flexWrap: "wrap" }}
      >
        <Link href="/families">Families</Link>
        <Link href="/stock">Stock</Link>
        <Link href="/distribute">Distribute</Link>
        <Link href="/report">Report</Link>
        <ThemeToggle />
      </nav>
    </header>
  );
}
