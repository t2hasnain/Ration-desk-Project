import { describe, expect, it } from "vitest";
import { createRationDesk, type FamilyInput } from "@/lib/ration-desk";

function family(overrides: Partial<FamilyInput>): FamilyInput {
  return {
    name: "Sana Bibi",
    cnic: "42101-3333333-1",
    phone: "03111234567",
    area: "Naya Nazimabad",
    members: 4,
    income: 18000,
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

describe("Feature 3: Distribution day (R16 to R21)", () => {
  it("R17-a: unregistered CNIC is refused and changes neither stock nor slip numbers", () => {
    const desk = deskWithStock(100);

    const result = desk.distribute("42101-9999999-9", "2026-12-14");

    expect(result.ok).toBe(false);
    expect(desk.getStock()).toEqual({ flour: 100, rice: 100, sugar: 100, oil: 100, daal: 100 });
    desk.registerFamily(family({}));
    expect(desk.distribute("42101-3333333-1", "2026-12-14")).toMatchObject({ slip: "SLIP-0001" });
  });

  it("R16-a: review family is refused with clear message and changes nothing", () => {
    const desk = deskWithStock(100);
    desk.registerFamily(
      family({ name: "Bilal Ahmed", cnic: "42101-2222222-1", members: 4, income: 40000 })
    );

    const result = desk.distribute("42101-2222222-1", "2026-12-14");

    expect(result.ok).toBe(false);
    expect(desk.getStock().flour).toBe(100);
  });

  it("R16-b: not_eligible family is refused with clear message and changes nothing", () => {
    const desk = deskWithStock(100);
    desk.registerFamily(
      family({ name: "Zafar Iqbal", cnic: "42101-2222222-2", members: 3, income: 60000 })
    );

    const result = desk.distribute("42101-2222222-2", "2026-12-14");

    expect(result.ok).toBe(false);
    expect(desk.getStock().flour).toBe(100);
  });

  it("R18-a: second ration in the same calendar month is refused and changes nothing", () => {
    const desk = deskWithStock(100);
    desk.registerFamily(family({ name: "Rashid Ali", cnic: "42101-1111111-1" }));
    desk.distribute("42101-1111111-1", "2026-12-05");

    const result = desk.distribute("42101-1111111-1", "2026-12-28");

    expect(result.ok).toBe(false);
    expect(desk.getStock().flour).toBe(90);
  });

  it("R18-b: ration on 2026-12-31 followed by 2027-01-01 is accepted", () => {
    const desk = deskWithStock(100);
    desk.registerFamily(family({ name: "Rashid Ali", cnic: "42101-1111111-1" }));
    desk.distribute("42101-1111111-1", "2026-12-31");

    const result = desk.distribute("42101-1111111-1", "2027-01-01");

    expect(result).toMatchObject({ ok: true, slip: "SLIP-0002" });
  });

  it("R19-a: eligible family of 4 (Small limit) receives Small package", () => {
    const desk = deskWithStock(50);
    desk.registerFamily(family({ members: 4 }));

    const result = desk.distribute("42101-3333333-1", "2026-12-14");

    expect(result).toMatchObject({
      ok: true,
      package: { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 },
    });
  });

  it("R19-b: eligible family of 5 (Large limit) receives Large package", () => {
    const desk = deskWithStock(50);
    desk.registerFamily(family({ name: "Tariq Mehmood", cnic: "42101-3333333-2", members: 5 }));

    const result = desk.distribute("42101-3333333-2", "2026-12-14");

    expect(result).toMatchObject({
      ok: true,
      package: { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 },
    });
  });

  it("R19-c: insufficient stock for any single item refuses distribution and leaves all stock unchanged", () => {
    const desk = createRationDesk();
    desk.addStock("flour", 50);
    desk.addStock("rice", 50);
    desk.addStock("sugar", 50);
    desk.addStock("oil", 3);
    desk.addStock("daal", 50);
    desk.registerFamily(family({ name: "Tariq Mehmood", cnic: "42101-3333333-2", members: 5 }));

    const result = desk.distribute("42101-3333333-2", "2026-12-14");

    expect(result.ok).toBe(false);
    expect(desk.getStock()).toEqual({ flour: 50, rice: 50, sugar: 50, oil: 3, daal: 50 });
  });

  it("R20-a: accepted distribution deducts exact package amounts from stock", () => {
    const desk = createRationDesk();
    desk.addStock("flour", 30);
    desk.addStock("rice", 15);
    desk.addStock("sugar", 6);
    desk.addStock("oil", 6);
    desk.addStock("daal", 6);
    desk.registerFamily(family({ members: 4 }));

    desk.distribute("42101-3333333-1", "2026-12-14");

    expect(desk.getStock()).toEqual({ flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 });
  });

  it("R20-b: stock that is exactly enough succeeds and leaves 0 stock", () => {
    const desk = createRationDesk();
    desk.addStock("flour", 10);
    desk.addStock("rice", 5);
    desk.addStock("sugar", 2);
    desk.addStock("oil", 2);
    desk.addStock("daal", 2);
    desk.registerFamily(family({ members: 4 }));

    const result = desk.distribute("42101-3333333-1", "2026-12-14");

    expect(result.ok).toBe(true);
    expect(desk.getStock()).toEqual({ flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 });
  });

  it("R21-a: accepted distributions receive sequential slip numbers SLIP-0001, SLIP-0002", () => {
    const desk = deskWithStock(100);
    desk.registerFamily(family({ name: "Sana Bibi", cnic: "42101-3333333-1" }));
    desk.registerFamily(family({ name: "Tariq Mehmood", cnic: "42101-3333333-2", members: 5 }));

    const first = desk.distribute("42101-3333333-1", "2026-12-14");
    const second = desk.distribute("42101-3333333-2", "2026-12-14");

    expect(first).toMatchObject({ ok: true, slip: "SLIP-0001" });
    expect(second).toMatchObject({ ok: true, slip: "SLIP-0002" });
  });

  it("R21-b: refused attempts do not consume or advance slip numbers", () => {
    const desk = deskWithStock(100);
    desk.registerFamily(family({ name: "Sana Bibi", cnic: "42101-3333333-1" }));
    desk.registerFamily(family({ name: "Tariq Mehmood", cnic: "42101-3333333-2", members: 5 }));
    desk.distribute("42101-3333333-1", "2026-12-14");

    expect(desk.distribute("42101-9999999-9", "2026-12-14").ok).toBe(false);
    expect(desk.distribute("42101-3333333-1", "2026-12-20").ok).toBe(false);

    const next = desk.distribute("42101-3333333-2", "2026-12-21");
    expect(next).toMatchObject({ ok: true, slip: "SLIP-0002" });
  });
});
