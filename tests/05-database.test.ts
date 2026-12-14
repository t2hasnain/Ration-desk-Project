import { describe, expect, it } from "vitest";
import { createRationDesk, ITEMS, type Item } from "@/lib/ration-desk";
import {
  distributeWithRepo,
  registerFamilyWithRepo,
  rowsToDeskData,
  type DeskDbRows,
  type DeskRepository,
  type DistributionRow,
  type FamilyRow,
} from "@/lib/db";

function createMemoryRepo(initial?: Partial<DeskDbRows>) {
  const rows: DeskDbRows = {
    families: initial?.families ? initial.families.map((f) => ({ ...f })) : [],
    stock: initial?.stock
      ? initial.stock.map((s) => ({ ...s }))
      : ITEMS.map((item) => ({ item, quantity: 0 })),
    distributions: initial?.distributions
      ? initial.distributions.map((d) => ({ ...d }))
      : [],
    lastSlip: initial?.lastSlip ?? 0,
  };

  let writes = 0;

  const repo: DeskRepository = {
    async loadRows() {
      return {
        families: rows.families.map((f) => ({ ...f })),
        stock: rows.stock.map((s) => ({ ...s })),
        distributions: rows.distributions.map((d) => ({ ...d })),
        lastSlip: rows.lastSlip,
      };
    },
    async insertFamily(row) {
      writes += 1;
      rows.families.push({ id: rows.families.length + 1, ...row });
    },
    async updateStockQuantity(item, quantity) {
      writes += 1;
      const found = rows.stock.find((s) => s.item === item);
      if (found) found.quantity = quantity;
      else rows.stock.push({ item, quantity });
    },
    async saveDistribution(dist: Omit<DistributionRow, "id">, newStock: Record<Item, number>, lastSlip: number) {
      writes += 1;
      rows.distributions.push({ id: rows.distributions.length + 1, ...dist });
      for (const item of ITEMS) {
        const found = rows.stock.find((s) => s.item === item);
        if (found) found.quantity = newStock[item];
        else rows.stock.push({ item, quantity: newStock[item] });
      }
      rows.lastSlip = lastSlip;
    },
  };

  return { repo, rows, getWrites: () => writes };
}

describe("Level 2: Database persistence (D1 to D5)", () => {
  it("D1-a: rowsToDeskData reconstructs families order, 5 stock items, distributions, and next slip counter", () => {
    const families: FamilyRow[] = [
      {
        id: 1,
        cnic: "42101-1111111-1",
        name: "Rashid Ali",
        phone: "03001234567",
        area: "Orangi",
        members: 4,
        income: 20000,
        status: "eligible",
      },
      {
        id: 2,
        cnic: "42101-2222222-2",
        name: "Sana Bibi",
        phone: "03111234567",
        area: "Lyari",
        members: 3,
        income: 15000,
        status: "eligible",
      },
    ];

    const data = rowsToDeskData({
      families,
      stock: [
        { item: "flour", quantity: 50 },
        { item: "rice", quantity: 30 },
        { item: "sugar", quantity: 10 },
        { item: "oil", quantity: 10 },
        { item: "daal", quantity: 10 },
      ],
      distributions: [
        {
          id: 1,
          slip: "SLIP-0001",
          cnic: "42101-1111111-1",
          dist_date: "2026-12-14",
          dist_month: "2026-12",
          area: "Orangi",
          flour: 10,
          rice: 5,
          sugar: 2,
          oil: 2,
          daal: 2,
        },
      ],
      lastSlip: 1,
    });

    const desk = createRationDesk(data);
    expect(desk.getFamily("42101-1111111-1")?.name).toBe("Rashid Ali");
    expect(desk.getStock()).toEqual({ flour: 50, rice: 30, sugar: 10, oil: 10, daal: 10 });
    expect(desk.getMonthlyReport("2026-12").familiesServed).toBe(1);
    expect(desk.distribute("42101-2222222-2", "2026-12-15")).toMatchObject({
      ok: true,
      slip: "SLIP-0002",
    });
  });

  it("D2-a: persisted table rows reload into a fresh createRationDesk instance with identical state", async () => {
    const { repo } = createMemoryRepo();
    const res = await registerFamilyWithRepo(repo, {
      name: "Rashid Ali",
      cnic: "42101-1234567-1",
      phone: "03001234567",
      area: "Orangi",
      members: 4,
      income: 20000,
    });
    expect(res).toMatchObject({ ok: true, status: "eligible" });

    const reloaded = createRationDesk(rowsToDeskData(await repo.loadRows()));
    expect(reloaded.getFamily("42101-1234567-1")?.name).toBe("Rashid Ali");
  });

  it("D3-a: refused registration returns error and performs zero database writes", async () => {
    const { repo, getWrites } = createMemoryRepo({
      families: [
        {
          id: 1,
          cnic: "42101-1234567-1",
          name: "Rashid Ali",
          phone: "03001234567",
          area: "Orangi",
          members: 4,
          income: 20000,
          status: "eligible",
        },
      ],
    });

    const badPhone = await registerFamilyWithRepo(repo, {
      name: "Sana Bibi",
      cnic: "42101-2222222-2",
      phone: "0300123456",
      area: "Orangi",
      members: 4,
      income: 20000,
    });
    const duplicate = await registerFamilyWithRepo(repo, {
      name: "Another Name",
      cnic: "42101-1234567-1",
      phone: "03001234567",
      area: "Orangi",
      members: 4,
      income: 20000,
    });

    expect(badPhone.ok).toBe(false);
    expect(duplicate.ok).toBe(false);
    expect(getWrites()).toBe(0);
  });

  it("D4-a: accepted distribution writes slip, updated stock rows, and incremented last_slip", async () => {
    const { repo, rows } = createMemoryRepo({
      families: [
        {
          id: 1,
          cnic: "42101-3333333-1",
          name: "Sana Bibi",
          phone: "03111234567",
          area: "Naya Nazimabad",
          members: 4,
          income: 18000,
          status: "eligible",
        },
      ],
      stock: [
        { item: "flour", quantity: 20 },
        { item: "rice", quantity: 10 },
        { item: "sugar", quantity: 4 },
        { item: "oil", quantity: 4 },
        { item: "daal", quantity: 4 },
      ],
      lastSlip: 0,
    });

    const res = await distributeWithRepo(repo, "42101-3333333-1", "2026-12-14");

    expect(res).toMatchObject({ ok: true, slip: "SLIP-0001" });
    expect(rows.lastSlip).toBe(1);
    expect(rows.distributions).toHaveLength(1);
    expect(Object.fromEntries(rows.stock.map((s) => [s.item, s.quantity]))).toEqual({
      flour: 10,
      rice: 5,
      sugar: 2,
      oil: 2,
      daal: 2,
    });
  });

  it("D4-b: refused distribution due to short stock leaves stored stock and last_slip untouched", async () => {
    const { repo, rows, getWrites } = createMemoryRepo({
      families: [
        {
          id: 1,
          cnic: "42101-3333333-2",
          name: "Tariq Mehmood",
          phone: "03211234567",
          area: "Korangi",
          members: 5,
          income: 25000,
          status: "eligible",
        },
      ],
      stock: [
        { item: "flour", quantity: 50 },
        { item: "rice", quantity: 50 },
        { item: "sugar", quantity: 50 },
        { item: "oil", quantity: 2 },
        { item: "daal", quantity: 50 },
      ],
      lastSlip: 1,
    });

    const res = await distributeWithRepo(repo, "42101-3333333-2", "2026-12-14");

    expect(res.ok).toBe(false);
    expect(getWrites()).toBe(0);
    expect(rows.lastSlip).toBe(1);
    expect(rows.stock.find((s) => s.item === "oil")?.quantity).toBe(2);
  });

  it("D5-a: importing lib/db and lib/ration-desk succeeds without Supabase env vars at module load", () => {
    expect(typeof rowsToDeskData).toBe("function");
    expect(typeof createRationDesk).toBe("function");
  });
});
