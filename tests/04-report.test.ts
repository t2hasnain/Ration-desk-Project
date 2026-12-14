import { describe, expect, it } from "vitest";
import { createRationDesk, type FamilyInput } from "@/lib/ration-desk";
import { formatMonthlyReportCsv } from "@/lib/report-csv";

function family(overrides: Partial<FamilyInput>): FamilyInput {
  return {
    name: "Rashid Ali",
    cnic: "42101-1111111-1",
    phone: "03001234567",
    area: "Orangi",
    members: 4,
    income: 20000,
    ...overrides,
  };
}

function deskWithStock(amount: number) {
  const desk = createRationDesk();
  for (const item of ["flour", "rice", "sugar", "oil", "daal"]) {
    desk.addStock(item, amount);
  }
  return desk;
}

describe("Feature 4: Monthly report (R22 to R26)", () => {
  it("R22-a: counts only families served in the requested month", () => {
    const desk = deskWithStock(200);
    desk.registerFamily(family({ cnic: "42101-1111111-1" }));
    desk.registerFamily(family({ name: "Sana Bibi", cnic: "42101-2222222-2" }));
    desk.registerFamily(family({ name: "Tariq Mehmood", cnic: "42101-3333333-3" }));
    desk.distribute("42101-1111111-1", "2026-12-05");
    desk.distribute("42101-2222222-2", "2026-12-20");
    desk.distribute("42101-3333333-3", "2026-11-28");

    expect(desk.getMonthlyReport("2026-12").familiesServed).toBe(2);
  });

  it("R22-b: month with no distributions returns 0 for served, all areas, and all items", () => {
    const desk = deskWithStock(200);

    expect(desk.getMonthlyReport("2026-10")).toEqual({
      familiesServed: 0,
      byArea: { "Naya Nazimabad": 0, Orangi: 0, Korangi: 0, Lyari: 0, Malir: 0 },
      stockUsed: { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 },
      notServed: [],
    });
  });

  it("R23-a: area breakdown includes all 5 areas with 0 for unserved areas", () => {
    const desk = deskWithStock(200);
    desk.registerFamily(family({ cnic: "42101-1111111-1", area: "Orangi" }));
    desk.registerFamily(family({ name: "Sana Bibi", cnic: "42101-2222222-2", area: "Orangi" }));
    desk.registerFamily(family({ name: "Tariq Mehmood", cnic: "42101-3333333-3", area: "Lyari" }));
    desk.distribute("42101-1111111-1", "2026-12-05");
    desk.distribute("42101-2222222-2", "2026-12-06");
    desk.distribute("42101-3333333-3", "2026-12-07");

    expect(desk.getMonthlyReport("2026-12").byArea).toEqual({
      "Naya Nazimabad": 0,
      Orangi: 2,
      Korangi: 0,
      Lyari: 1,
      Malir: 0,
    });
  });

  it("R24-a: stockUsed totals all 5 items distributed in that month only", () => {
    const desk = deskWithStock(200);
    desk.registerFamily(family({ cnic: "42101-1111111-1", members: 4 }));
    desk.registerFamily(family({ name: "Sana Bibi", cnic: "42101-2222222-2", members: 6 }));
    desk.distribute("42101-1111111-1", "2026-12-05");
    desk.distribute("42101-2222222-2", "2026-12-06");
    desk.distribute("42101-1111111-1", "2027-01-05");

    expect(desk.getMonthlyReport("2026-12").stockUsed).toEqual({
      flour: 30,
      rice: 15,
      sugar: 6,
      oil: 6,
      daal: 6,
    });
  });

  it("R25-a: notServed lists unserved eligible CNICs in registration order and excludes review/not_eligible", () => {
    const desk = deskWithStock(200);
    desk.registerFamily(family({ name: "Rashid Ali", cnic: "42101-1111111-1" }));
    desk.registerFamily(family({ name: "Sana Bibi", cnic: "42101-2222222-2" }));
    desk.registerFamily(family({ name: "Tariq Mehmood", cnic: "42101-3333333-3" }));
    desk.registerFamily(family({ name: "Bilal", cnic: "42101-4444444-4", members: 4, income: 40000 }));
    desk.registerFamily(family({ name: "Zafar", cnic: "42101-5555555-5", members: 3, income: 60000 }));
    desk.distribute("42101-2222222-2", "2026-12-10");

    expect(desk.getMonthlyReport("2026-12").notServed).toEqual([
      "42101-1111111-1",
      "42101-3333333-3",
    ]);
  });

  it("R25-b: family served last month but not this month appears in notServed", () => {
    const desk = deskWithStock(200);
    desk.registerFamily(family({ cnic: "42101-1111111-1" }));
    desk.distribute("42101-1111111-1", "2026-11-10");

    expect(desk.getMonthlyReport("2026-12").notServed).toEqual(["42101-1111111-1"]);
  });

  it("R26-a: CSV formatter outputs exact report numbers, family names, and masked CNICs only", () => {
    const desk = deskWithStock(200);
    desk.registerFamily(family({ cnic: "42101-1111111-1", members: 4 }));
    desk.registerFamily(family({ name: "Sana Bibi", cnic: "42101-2222222-2", members: 6 }));
    desk.registerFamily(family({ name: "Tariq Mehmood", cnic: "42101-3333333-3" }));
    desk.distribute("42101-1111111-1", "2026-12-05");
    desk.distribute("42101-2222222-2", "2026-12-06");
    const report = desk.getMonthlyReport("2026-12");

    const csv = formatMonthlyReportCsv("2026-12", report, (cnic) => desk.getFamily(cnic));

    expect(csv).toContain("2026-12");
    expect(csv).toContain("Families served,2");
    expect(csv).toContain("flour,30");
    expect(csv).toContain("Tariq Mehmood");
    expect(csv).toContain("42101-*******-3");
    expect(csv).not.toContain("42101-3333333-3");
  });
});
