"use client";

import { useEffect, useState } from "react";
import {
  ITEMS,
  LARGE_PACKAGE,
  SMALL_PACKAGE,
  createRationDesk,
  type Item,
} from "@/lib/ration-desk";
import { loadDeskData, saveDeskData } from "@/app/lib/storage";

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

export default function StockPage() {
  const [stock, setStock] = useState<Record<Item, number> | null>(null);
  const [low, setLow] = useState<Item[]>([]);
  const [item, setItem] = useState<string>(ITEMS[0]);
  const [quantity, setQuantity] = useState("50");
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  function refresh() {
    const desk = createRationDesk(loadDeskData());
    setStock(desk.getStock());
    setLow(desk.getLowStockItems());
  }

  useEffect(() => {
    refresh();
  }, []);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const desk = createRationDesk(loadDeskData());
    const result = desk.addStock(item, Number(quantity));

    if (!result.ok) {
      setFeedback({ ok: false, text: result.error });
      return;
    }

    saveDeskData(desk.getData());
    setStock(desk.getStock());
    setLow(desk.getLowStockItems());
    setFeedback({ ok: true, text: `Added ${quantity} ${UNITS[item as Item]} of ${item}.` });
  }

  return (
    <main>
      <h1 style={{ marginTop: 0, marginBottom: "8px" }}>Stock</h1>
      <p style={{ color: "var(--muted)", marginTop: 0, marginBottom: "24px" }}>
        Add arriving ration and watch what is running low.
      </p>

      {low.length > 0 && (
        <div className="banner-error" role="alert">
          Low stock warning: {low.join(", ")}
        </div>
      )}

      <section className="card">
        <h2 style={{ marginTop: 0, fontSize: "1.1rem" }}>Add Stock</h2>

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
            alignItems: "end",
          }}
        >
          <label>
            <span style={{ display: "block", marginBottom: "6px", fontWeight: 500 }}>Item</span>
            <select value={item} onChange={(e) => setItem(e.target.value)}>
              {ITEMS.map((name) => (
                <option key={name} value={name}>
                  {label(name)} ({UNITS[name]})
                </option>
              ))}
            </select>
          </label>

          <label>
            <span style={{ display: "block", marginBottom: "6px", fontWeight: 500 }}>
              Quantity
            </span>
            <input
              type="number"
              className="tabular"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              min={1}
              step={1}
              required
            />
          </label>

          <div>
            <button type="submit" className="btn-primary">
              Add stock
            </button>
          </div>
        </form>
      </section>

      <section className="card">
        <h2 style={{ marginTop: 0, fontSize: "1.1rem" }}>Current Stock</h2>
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
              {ITEMS.map((name) => (
                <tr key={name}>
                  <td>{label(name)}</td>
                  <td className="tabular">{stock ? stock[name] : 0}</td>
                  <td>{UNITS[name]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card">
        <h2 style={{ marginTop: 0, fontSize: "1.1rem" }}>Ration Packages</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Package</th>
                <th>Family size</th>
                {ITEMS.map((name) => (
                  <th key={name}>{label(name)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Small</td>
                <td>1 to 4 members</td>
                {ITEMS.map((name) => (
                  <td key={name} className="tabular">
                    {SMALL_PACKAGE[name]}
                  </td>
                ))}
              </tr>
              <tr>
                <td>Large</td>
                <td>5 or more members</td>
                {ITEMS.map((name) => (
                  <td key={name} className="tabular">
                    {LARGE_PACKAGE[name]}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
