"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AREAS, type Status } from "@/lib/ration-desk";
import type { PublicFamily } from "@/lib/db";
import {
  apiApproveFamily,
  apiRegisterFamily,
  fetchCurrentUser,
  fetchDeskSnapshot,
  getCurrentMonth,
  type StaffUser,
} from "@/app/lib/desk-client";

function formatStatus(status: Status): string {
  if (status === "not_eligible") return "not eligible";
  return status;
}

export default function FamiliesPage() {
  const [families, setFamilies] = useState<PublicFamily[]>([]);
  const [user, setUser] = useState<StaffUser | null>(null);
  const [approvingId, setApprovingId] = useState<number | null>(null);
  const [month, setMonth] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState<"all" | Status>("all");
  const [query, setQuery] = useState("");

  const [name, setName] = useState("");
  const [cnic, setCnic] = useState("");
  const [phone, setPhone] = useState("");
  const [area, setArea] = useState<string>(AREAS[0]);
  const [members, setMembers] = useState("4");
  const [income, setIncome] = useState("20000");
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    const m = getCurrentMonth();
    setMonth(m);
    fetchCurrentUser().then(setUser);
    fetchDeskSnapshot(m)
      .then((res) => {
        if (res.ok) setFamilies(res.snapshot.families);
        else setFeedback({ ok: false, text: res.error });
      })
      .catch(() => setFeedback({ ok: false, text: "Could not load families." }))
      .finally(() => setLoading(false));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const result = await apiRegisterFamily(
        {
          name,
          cnic,
          phone,
          area,
          members: Number(members),
          income: Number(income),
        },
        month || getCurrentMonth()
      );

      if (!result.ok) {
        setFeedback({ ok: false, text: result.error });
        return;
      }

      setFamilies(result.snapshot.families);
      setFeedback({
        ok: true,
        text: `Family registered. Status: ${formatStatus(result.status)}.`,
      });
      setName("");
      setCnic("");
      setPhone("");
    } catch {
      setFeedback({ ok: false, text: "Could not save family. Please try again." });
    } finally {
      setSaving(false);
    }
  }

  async function handleApprove(familyId: number) {
    setApprovingId(familyId);
    setFeedback(null);
    try {
      const res = await apiApproveFamily(familyId, month || getCurrentMonth());
      if (!res.ok) {
        setFeedback({ ok: false, text: res.error });
        return;
      }
      setFamilies(res.snapshot.families);
      setFeedback({
        ok: true,
        text: `Family approved as eligible by ${res.approvedBy}.`,
      });
    } catch {
      setFeedback({ ok: false, text: "Could not approve family." });
    } finally {
      setApprovingId(null);
    }
  }

  const visible = families.filter((f) => {
    if (filter !== "all" && f.status !== filter) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      f.name.toLowerCase().includes(q) ||
      f.area.toLowerCase().includes(q) ||
      f.maskedCnic.toLowerCase().includes(q)
    );
  });

  return (
    <main>
      <h1 style={{ marginTop: 0, marginBottom: "8px" }}>Families</h1>
      <p style={{ color: "var(--muted)", marginTop: 0, marginBottom: "24px" }}>
        Register a family, check eligibility, and see this month&apos;s ration status.
      </p>

      <section className="card">
        <h2 style={{ marginTop: 0, fontSize: "1.1rem" }}>Register Family</h2>

        {feedback && (
          <div className={feedback.ok ? "banner-ok" : "banner-error"} role="status">
            {feedback.text}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "16px",
          }}
        >
          <label>
            <span style={{ display: "block", marginBottom: "6px", fontWeight: 500 }}>
              Head of family name
            </span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Rashid Ali"
              required
            />
          </label>

          <label>
            <span style={{ display: "block", marginBottom: "6px", fontWeight: 500 }}>
              CNIC
            </span>
            <input
              type="text"
              className="tabular"
              value={cnic}
              onChange={(e) => setCnic(e.target.value)}
              placeholder="42101-1234567-1"
              required
            />
          </label>

          <label>
            <span style={{ display: "block", marginBottom: "6px", fontWeight: 500 }}>
              Phone
            </span>
            <input
              type="text"
              className="tabular"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="03001234567"
              required
            />
          </label>

          <label>
            <span style={{ display: "block", marginBottom: "6px", fontWeight: 500 }}>
              Area
            </span>
            <select value={area} onChange={(e) => setArea(e.target.value)}>
              {AREAS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>

          <label>
            <span style={{ display: "block", marginBottom: "6px", fontWeight: 500 }}>
              Family members
            </span>
            <input
              type="number"
              className="tabular"
              value={members}
              onChange={(e) => setMembers(e.target.value)}
              min={1}
              max={20}
              step={1}
              required
            />
          </label>

          <label>
            <span style={{ display: "block", marginBottom: "6px", fontWeight: 500 }}>
              Monthly income (Rs)
            </span>
            <input
              type="number"
              className="tabular"
              value={income}
              onChange={(e) => setIncome(e.target.value)}
              min={0}
              step={1}
              required
            />
          </label>

          <div style={{ gridColumn: "1 / -1", paddingTop: "4px" }}>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? "Saving..." : "Register"}
            </button>
          </div>
        </form>
      </section>

      <section className="card">
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px",
            marginBottom: "16px",
          }}
        >
          <h2 style={{ margin: 0, fontSize: "1.1rem" }}>
            Registered Families ({visible.length})
          </h2>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            {(["all", "eligible", "review", "not_eligible"] as const).map((status) => (
              <button
                key={status}
                type="button"
                className={filter === status ? "btn-primary" : "btn-outline"}
                style={{ padding: "6px 12px", fontSize: "0.85rem" }}
                onClick={() => setFilter(status)}
              >
                {status === "all" ? "All" : formatStatus(status)}
              </button>
            ))}
          </div>
        </div>

        <div style={{ marginBottom: "16px" }}>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, area, or masked CNIC..."
            aria-label="Search registered families"
          />
        </div>

        {loading ? (
          <p style={{ color: "var(--muted)", marginBottom: 0 }}>Loading families...</p>
        ) : visible.length === 0 ? (
          <p style={{ color: "var(--muted)", marginBottom: 0 }}>
            No families match this filter.
          </p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>CNIC</th>
                  <th>Area</th>
                  <th>Members</th>
                  <th>Status</th>
                  <th>This month ({month})</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((family) => (
                  <tr key={family.id}>
                    <td>{family.name}</td>
                    <td className="tabular">{family.maskedCnic}</td>
                    <td>{family.area}</td>
                    <td className="tabular">{family.members}</td>
                    <td>
                      {formatStatus(family.status)}
                      {family.approvedBy && (
                        <span
                          style={{
                            display: "block",
                            fontSize: "0.75rem",
                            color: "var(--muted)",
                          }}
                        >
                          Approved by {family.approvedBy}
                        </span>
                      )}
                    </td>
                    <td>
                      {family.thisMonthSlip ? (
                        <Link
                          href={`/distribute?slip=${encodeURIComponent(family.thisMonthSlip)}`}
                          className="btn-outline tabular"
                          style={{ display: "inline-block", fontSize: "0.82rem" }}
                        >
                          {family.thisMonthSlip}
                        </Link>
                      ) : family.status === "eligible" ? (
                        <Link
                          href={`/distribute?family=${family.id}`}
                          className="btn-primary"
                          style={{
                            display: "inline-block",
                            padding: "5px 10px",
                            fontSize: "0.82rem",
                          }}
                        >
                          Give ration
                        </Link>
                      ) : family.status === "review" && user?.role === "supervisor" ? (
                        <button
                          type="button"
                          className="btn-primary"
                          style={{ padding: "5px 10px", fontSize: "0.82rem" }}
                          disabled={approvingId === family.id}
                          onClick={() => handleApprove(family.id)}
                        >
                          {approvingId === family.id ? "Approving..." : "Approve"}
                        </button>
                      ) : (
                        <span style={{ color: "var(--muted)", fontSize: "0.85rem" }}>—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
