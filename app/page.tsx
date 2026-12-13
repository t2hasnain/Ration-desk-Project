import Link from "next/link";

export default function Home() {
  return (
    <main>
      <h1 style={{ marginTop: 0, marginBottom: "8px" }}>Ration Desk</h1>
      <p style={{ color: "var(--muted)", marginTop: 0, marginBottom: "24px" }}>
        Monthly ration registration, stock tracking, distribution slips, and reporting.
      </p>

      <section className="card">
        <h2 style={{ marginTop: 0, fontSize: "1.1rem" }}>Start Here</h2>
        <p style={{ marginTop: 0, color: "var(--muted)" }}>
          Register families first to check eligibility, then manage stock and distribute monthly ration.
        </p>
        <Link href="/families" className="btn-primary" style={{ display: "inline-block" }}>
          Go to Families
        </Link>
      </section>
    </main>
  );
}
