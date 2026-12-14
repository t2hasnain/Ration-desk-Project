"use client";

import { useEffect, useState } from "react";
import {
  AREAS,
  ITEMS,
  createRationDesk,
  maskCnic,
  type Family,
  type Item,
  type MonthlyReport,
} from "@/lib/ration-desk";
import { formatMonthlyReportCsv } from "@/lib/report-csv";
import { loadDeskData } from "@/app/lib/storage";

const UNITS: Record<Item, string> = {
  flour: "kg",
  rice: "kg",
  sugar: "kg",
  oil: "litres",
  daal: "kg",
};

function currentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

function label(item: string): string {
  return item.charAt(0).toUpperCase() + item.slice(1);
}

export default function ReportPage() {
  const [month, setMonth] = useState("");
  const [report, setReport] = useState<MonthlyReport | null>(null);
  const [families, setFamilies] = useState<Record<string, Family>>({});

  useEffect(() => {
    setMonth(currentMonth());
  }, []);

  useEffect(() => {
    if (!month) return;
    const desk = createRationDesk(loadDeskData());
    const next = desk.getMonthlyReport(month);
    const lookup: Record<string, Family> = {};
    for (const cnic of next.notServed) {
      const found = desk.getFamily(cnic);
      if (found) lookup[cnic] = found;
    }
    setFamilies(lookup);
    setReport(next);
  }, [month]);

  function downloadCsv() {
    if (!report) return;
    const csv = formatMonthlyReportCsv(month, report, (cnic) => families[cnic]);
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
          <button type="button" className="btn-primary" onClick={downloadCsv} disabled={!report}>
            Download CSV
          </button>
        </div>
      </section>

      {report && (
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
                    {report.notServed.map((cnic) => (
                      <tr key={cnic}>
                        <td>{families[cnic]?.name ?? ""}</td>
                        <td className="tabular">{maskCnic(cnic)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </main>
  );
}
