"use client";

import { useEffect, useState } from "react";
import {
  AREAS,
  createRationDesk,
  maskCnic,
  type Family,
  type Status,
} from "@/lib/ration-desk";
import { loadDeskData, saveDeskData } from "@/app/lib/storage";

function formatStatus(status: Status): string {
  if (status === "not_eligible") return "not eligible";
  return status;
}

export default function FamiliesPage() {
  const [families, setFamilies] = useState<Family[]>([]);
  const [name, setName] = useState("");
  const [cnic, setCnic] = useState("");
  const [phone, setPhone] = useState("");
  const [area, setArea] = useState<string>(AREAS[0]);
  const [members, setMembers] = useState("4");
  const [income, setIncome] = useState("20000");
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(
    null
  );

  useEffect(() => {
    const saved = loadDeskData() as { families?: Family[] } | undefined;
    if (saved && Array.isArray(saved.families)) {
      setFamilies(saved.families);
    }
  }, []);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const desk = createRationDesk(loadDeskData());
    const result = desk.registerFamily({
      name,
      cnic,
      phone,
      area,
      members: Number(members),
      income: Number(income),
    });

    if (!result.ok) {
      setFeedback({ ok: false, text: result.error });
      return;
    }

    const updated = desk.getData() as { families: Family[] };
    saveDeskData(updated);
    setFamilies(updated.families);
    setFeedback({
      ok: true,
      text: `Family registered. Status: ${formatStatus(result.status)}.`,
    });
    setName("");
    setCnic("");
    setPhone("");
  }

  return (
    <main>
      <h1 style={{ marginTop: 0, marginBottom: "8px" }}>Families</h1>
      <p style={{ color: "var(--muted)", marginTop: 0, marginBottom: "24px" }}>
        Register a family and check monthly ration eligibility.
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
            <button type="submit" className="btn-primary">
              Register
            </button>
          </div>
        </form>
      </section>

      <section className="card">
        <h2 style={{ marginTop: 0, fontSize: "1.1rem" }}>
          Registered Families ({families.length})
        </h2>

        {families.length === 0 ? (
          <p style={{ color: "var(--muted)", marginBottom: 0 }}>
            No families registered yet.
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
                </tr>
              </thead>
              <tbody>
                {families.map((family) => (
                  <tr key={family.cnic}>
                    <td>{family.name}</td>
                    <td className="tabular">{maskCnic(family.cnic)}</td>
                    <td>{family.area}</td>
                    <td className="tabular">{family.members}</td>
                    <td>{formatStatus(family.status)}</td>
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
