"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ITEMS, type Item } from "@/lib/ration-desk";
import type { PublicFamily, PublicSlip } from "@/lib/db";
import {
  apiDistribute,
  fetchDeskSnapshot,
  getCurrentMonth,
} from "@/app/lib/desk-client";

const UNITS: Record<Item, string> = {
  flour: "kg",
  rice: "kg",
  sugar: "kg",
  oil: "litres",
  daal: "kg",
};

function today(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

function label(item: string): string {
  return item.charAt(0).toUpperCase() + item.slice(1);
}

function DistributeContent() {
  const searchParams = useSearchParams();
  const [families, setFamilies] = useState<PublicFamily[]>([]);
  const [slips, setSlips] = useState<PublicSlip[]>([]);
  const [stock, setStock] = useState<Record<Item, number> | null>(null);
  const [low, setLow] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [selectedFamilyId, setSelectedFamilyId] = useState<number | null>(null);
  const [manualCnic, setManualCnic] = useState("");
  const [date, setDate] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [slip, setSlip] = useState<PublicSlip | null>(null);

  useEffect(() => {
    setDate(today());
    const familyParam = searchParams.get("family");
    const slipParam = searchParams.get("slip");

    fetchDeskSnapshot(getCurrentMonth())
      .then((res) => {
        if (!res.ok) {
          setError(res.error);
          return;
        }
        setFamilies(res.snapshot.families);
        setSlips(res.snapshot.slips);
        setStock(res.snapshot.stock);
        setLow(res.snapshot.lowStock);

        if (familyParam) {
          const id = Number(familyParam);
          if (res.snapshot.families.some((f) => f.id === id)) {
            setSelectedFamilyId(id);
          }
        }
        if (slipParam) {
          const found = res.snapshot.slips.find((s) => s.slip === slipParam);
          if (found) setSlip(found);
        }
      })
      .catch(() => setError("Could not load distribution desk data."))
      .finally(() => setLoading(false));
  }, [searchParams]);

  const matchingFamilies = families.filter((f) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      f.name.toLowerCase().includes(q) ||
      f.area.toLowerCase().includes(q) ||
      f.maskedCnic.toLowerCase().includes(q)
    );
  });

  const selectedFamily =
    selectedFamilyId !== null ? families.find((f) => f.id === selectedFamilyId) ?? null : null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload = manualCnic.trim()
        ? { cnic: manualCnic.trim(), date }
        : selectedFamilyId !== null
          ? { familyId: selectedFamilyId, date }
          : { cnic: "", date };

      const result = await apiDistribute(payload);
      if (!result.ok) {
        setSlip(null);
        setError(result.error);
        return;
      }

      setFamilies(result.snapshot.families);
      setSlips(result.snapshot.slips);
      setStock(result.snapshot.stock);
      setLow(result.snapshot.lowStock);
      if (result.slipRecord) {
        setSlip(result.slipRecord);
      }
      setManualCnic("");
      setSelectedFamilyId(null);
    } catch {
      setError("Could not distribute ration. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main>
      <h1 style={{ marginTop: 0, marginBottom: "8px" }}>Distribution day</h1>
      <p style={{ color: "var(--muted)", marginTop: 0, marginBottom: "24px" }}>
        Pick a registered family (CNIC stays hidden) or enter a CNIC manually to issue a monthly ration slip.
      </p>

      {low.length > 0 && (
        <div className="banner-error" role="alert">
          Low stock warning: {low.join(", ")}
        </div>
      )}

      <section className="card">
        <h2 style={{ marginTop: 0, fontSize: "1.1rem" }}>Give ration</h2>

        {error && (
          <div className="banner-error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: "grid", gap: "16px" }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
              gap: "16px",
            }}
          >
            <label>
              <span style={{ display: "block", marginBottom: "6px", fontWeight: 500 }}>
                Search family (name, area, or masked CNIC)
              </span>
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Type name or area..."
              />
            </label>

            <label>
              <span style={{ display: "block", marginBottom: "6px", fontWeight: 500 }}>
                Choose registered family
              </span>
              <select
                value={selectedFamilyId ?? ""}
                onChange={(e) => {
                  const val = e.target.value;
                  setSelectedFamilyId(val ? Number(val) : null);
                  if (val) setManualCnic("");
                }}
              >
                <option value="">— Select family ({matchingFamilies.length}) —</option>
                {matchingFamilies.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name} · {f.maskedCnic} · {f.area} · {f.members}m (
                    {f.members <= 4 ? "Small" : "Large"}) ·{" "}
                    {f.thisMonthSlip ? `Served ${f.thisMonthSlip}` : f.status.replace("_", " ")}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {selectedFamily && (
            <div className="banner-ok" style={{ marginBottom: 0 }}>
              Selected: <strong>{selectedFamily.name}</strong> ·{" "}
              <span className="tabular">{selectedFamily.maskedCnic}</span> · {selectedFamily.area}{" "}
              · {selectedFamily.members} members ({selectedFamily.members <= 4 ? "Small" : "Large"}{" "}
              package) · Status: {selectedFamily.status.replace("_", " ")}
            </div>
          )}

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: "16px",
              alignItems: "end",
            }}
          >
            <label>
              <span style={{ display: "block", marginBottom: "6px", fontWeight: 500 }}>
                Or enter CNIC manually
              </span>
              <input
                type="text"
                className="tabular"
                value={manualCnic}
                onChange={(e) => {
                  setManualCnic(e.target.value);
                  if (e.target.value.trim()) setSelectedFamilyId(null);
                }}
                placeholder="42101-1234567-1"
              />
            </label>

            <label>
              <span style={{ display: "block", marginBottom: "6px", fontWeight: 500 }}>Date</span>
              <input
                type="date"
                className="tabular"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </label>

            <div>
              <button
                type="submit"
                className="btn-primary"
                disabled={saving || (!selectedFamilyId && !manualCnic.trim())}
              >
                {saving ? "Issuing..." : "Give ration"}
              </button>
            </div>
          </div>
        </form>
      </section>

      {slip && (
        <section className="card" aria-label="Ration slip">
          <h2 style={{ marginTop: 0, fontSize: "1.1rem" }}>
            Ration slip <span className="tabular">{slip.slip}</span>
          </h2>
          <p style={{ margin: "0 0 12px" }}>
            {slip.name} · <span className="tabular">{slip.maskedCnic}</span> · {slip.area} ·{" "}
            <span className="tabular">{slip.date}</span> · {slip.size} package
          </p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Amount</th>
                  <th>Unit</th>
                </tr>
              </thead>
              <tbody>
                {ITEMS.map((item) => (
                  <tr key={item}>
                    <td>{label(item)}</td>
                    <td className="tabular">{slip.package[item]}</td>
                    <td>{UNITS[item]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section className="card">
        <h2 style={{ marginTop: 0, fontSize: "1.1rem" }}>
          Recent slips this month ({slips.length})
        </h2>
        {loading ? (
          <p style={{ color: "var(--muted)", marginBottom: 0 }}>Loading slips...</p>
        ) : slips.length === 0 ? (
          <p style={{ color: "var(--muted)", marginBottom: 0 }}>No slips issued this month yet.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Slip</th>
                  <th>Name</th>
                  <th>CNIC</th>
                  <th>Area</th>
                  <th>Date</th>
                  <th>Package</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {slips.map((s) => (
                  <tr key={s.slip}>
                    <td className="tabular">{s.slip}</td>
                    <td>{s.name}</td>
                    <td className="tabular">{s.maskedCnic}</td>
                    <td>{s.area}</td>
                    <td className="tabular">{s.date}</td>
                    <td>{s.size}</td>
                    <td>
                      <button
                        type="button"
                        className="btn-outline"
                        style={{ fontSize: "0.8rem" }}
                        onClick={() => setSlip(s)}
                      >
                        View slip
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="card">
        <h2 style={{ marginTop: 0, fontSize: "1.1rem" }}>Stock left</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Amount</th>
                <th>Unit</th>
              </tr>
            </thead>
            <tbody>
              {ITEMS.map((item) => (
                <tr key={item}>
                  <td>{label(item)}</td>
                  <td className="tabular">{stock ? stock[item] : 0}</td>
                  <td>{UNITS[item]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

export default function DistributePage() {
  return (
    <Suspense fallback={<p style={{ color: "var(--muted)" }}>Loading distribution desk...</p>}>
      <DistributeContent />
    </Suspense>
  );
}
