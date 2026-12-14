"use client";

import { useEffect, useState } from "react";
import { ITEMS, createRationDesk, maskCnic, type Item } from "@/lib/ration-desk";
import { loadDeskData, saveDeskData } from "@/app/lib/storage";

const UNITS: Record<Item, string> = {
  flour: "kg",
  rice: "kg",
  sugar: "kg",
  oil: "litres",
  daal: "kg",
};

type Slip = {
  slip: string;
  name: string;
  cnic: string;
  area: string;
  date: string;
  size: "Small" | "Large";
  package: Record<Item, number>;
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

export default function DistributePage() {
  const [cnic, setCnic] = useState("");
  const [date, setDate] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [slip, setSlip] = useState<Slip | null>(null);
  const [stock, setStock] = useState<Record<Item, number> | null>(null);
  const [low, setLow] = useState<Item[]>([]);

  useEffect(() => {
    setDate(today());
    const desk = createRationDesk(loadDeskData());
    setStock(desk.getStock());
    setLow(desk.getLowStockItems());
  }, []);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const desk = createRationDesk(loadDeskData());
    const result = desk.distribute(cnic, date);

    if (!result.ok) {
      setSlip(null);
      setError(result.error);
      return;
    }

    const family = desk.getFamily(cnic);
    saveDeskData(desk.getData());
    setStock(desk.getStock());
    setLow(desk.getLowStockItems());
    setError(null);
    if (family) {
      setSlip({
        slip: result.slip,
        name: family.name,
        cnic: family.cnic,
        area: family.area,
        date,
        size: family.members <= 4 ? "Small" : "Large",
        package: result.package,
      });
    }
    setCnic("");
  }

  return (
    <main>
      <h1 style={{ marginTop: 0, marginBottom: "8px" }}>Distribution day</h1>
      <p style={{ color: "var(--muted)", marginTop: 0, marginBottom: "24px" }}>
        Give a family its monthly ration and print the slip number.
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

        <form
          onSubmit={handleSubmit}
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "16px",
            alignItems: "end",
          }}
        >
          <label>
            <span style={{ display: "block", marginBottom: "6px", fontWeight: 500 }}>CNIC</span>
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
            <button type="submit" className="btn-primary">
              Give ration
            </button>
          </div>
        </form>
      </section>

      {slip && (
        <section className="card" aria-label="Ration slip">
          <h2 style={{ marginTop: 0, fontSize: "1.1rem" }}>
            Ration slip <span className="tabular">{slip.slip}</span>
          </h2>
          <p style={{ margin: "0 0 12px" }}>
            {slip.name} · <span className="tabular">{maskCnic(slip.cnic)}</span> · {slip.area} ·{" "}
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
