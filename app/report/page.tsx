"use client";

import { useEffect, useState } from "react";
import { AREAS, ITEMS, type Item } from "@/lib/ration-desk";
import type { DeskSnapshot } from "@/lib/db";
import { fetchDeskSnapshot, getCurrentMonth } from "@/app/lib/desk-client";

const UNITS: Record<Item, string> = {
  flour: "kg",
  rice: "kg",
  sugar: "kg",
  oil: "litres",
  daal: "kg",
};

function label(item: string): string {
  return item.charAt(0).toUpperCase() + item.slice(1);
}

function csvCell(value: string | number): string {
  const text = String(value);
  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

function csvRow(...cells: Array<string | number>): string {
  return cells.map(csvCell).join(",");
}

export default function ReportPage() {
  const [month, setMonth] = useState("");
  const [report, setReport] = useState<DeskSnapshot["report"] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setMonth(getCurrentMonth());
  }, []);

  useEffect(() => {
    if (!month) return;
    setLoading(true);
    setError(null);
    fetchDeskSnapshot(month)
      .then((res) => {
        if (res.ok) setReport(res.snapshot.report);
        else setError(res.error);
      })
      .catch(() => setError("Could not load monthly report."))
      .finally(() => setLoading(false));
  }, [month]);

  function downloadCsv() {
    if (!report) return;
    const lines: string[] = [
      csvRow("Monthly report", month),
      csvRow("Families served", report.familiesServed),
      "",
      csvRow("Area", "Families served"),
      ...AREAS.map((area) => csvRow(area, report.byArea[area])),
      "",
      csvRow("Item", "Stock used", "Unit"),
      ...ITEMS.map((item) => csvRow(item, report.stockUsed[item], UNITS[item])),
      "",
      csvRow("Eligible families not served", "CNIC"),
      ...report.notServed.map((fam) => csvRow(fam.name, fam.maskedCnic)),
    ];
    const csv = lines.join("\r\n") + "\r\n";
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ration-report-${month}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main>
      <h1 style={{ marginTop: 0, marginBottom: "8px" }}>Monthly report</h1>
      <p style={{ color: "var(--muted)", marginTop: 0, marginBottom: "24px" }}>
        See how many families were helped and how much stock was used.
      </p>

      {error && (
        <div className="banner-error" role="alert">
          {error}
        </div>
      )}

      <section className="card">
        <div style={{ display: "flex", flexWrap: "wrap", gap: "16px", alignItems: "end" }}>
          <label style={{ minWidth: "220px" }}>
            <span style={{ display: "block", marginBottom: "6px", fontWeight: 500 }}>Month</span>
            <input
              type="month"
              className="tabular"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
            />
          </label>
          <button
            type="button"
            className="btn-primary"
            onClick={downloadCsv}
            disabled={!report || loading}
          >
            Download CSV
          </button>
        </div>
      </section>

      {loading ? (
        <p style={{ color: "var(--muted)" }}>Loading report...</p>
      ) : (
        report && (
          <>
            <section className="card">
              <h2 style={{ marginTop: 0, fontSize: "1.1rem" }}>Families served</h2>
              <p className="tabular" style={{ fontSize: "2rem", fontWeight: 600, margin: 0 }}>
                {report.familiesServed}
              </p>
            </section>

            <section className="card">
              <h2 style={{ marginTop: 0, fontSize: "1.1rem" }}>By area</h2>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Area</th>
                      <th>Families served</th>
                    </tr>
                  </thead>
                  <tbody>
                    {AREAS.map((area) => (
                      <tr key={area}>
                        <td>{area}</td>
                        <td className="tabular">{report.byArea[area]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="card">
              <h2 style={{ marginTop: 0, fontSize: "1.1rem" }}>Stock used</h2>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Item</th>
                      <th>Used</th>
                      <th>Unit</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ITEMS.map((item) => (
                      <tr key={item}>
                        <td>{label(item)}</td>
                        <td className="tabular">{report.stockUsed[item]}</td>
                        <td>{UNITS[item]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="card">
              <h2 style={{ marginTop: 0, fontSize: "1.1rem" }}>
                Eligible families not served ({report.notServed.length})
              </h2>
              {report.notServed.length === 0 ? (
                <p style={{ color: "var(--muted)", marginBottom: 0 }}>
                  All eligible families were served this month.
                </p>
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>CNIC</th>
                      </tr>
                    </thead>
                    <tbody>
                      {report.notServed.map((fam) => (
                        <tr key={fam.id || fam.maskedCnic}>
                          <td>{fam.name}</td>
                          <td className="tabular">{fam.maskedCnic}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )
      )}
    </main>
  );
}
