import { describe, expect, it } from "vitest";
import { createRationDesk, maskCnic } from "@/lib/ration-desk";

describe("Feature 1: Families (R1 to R10)", () => {
  it("R1-a: empty or whitespace-only head of family name is refused", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({
      name: "   ",
      cnic: "42101-1111111-1",
      phone: "03001234567",
      area: "Orangi",
      members: 4,
      income: 20000,
    });

    expect(result.ok).toBe(false);
    expect(desk.getFamily("42101-1111111-1")).toBeUndefined();
  });

  it("R2-a: valid CNIC in 5-7-1 format is accepted", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({
      name: "Rashid Ali",
      cnic: "42101-1234567-1",
      phone: "03001234567",
      area: "Orangi",
      members: 4,
      income: 20000,
    });

    expect(result).toMatchObject({ ok: true, status: "eligible" });
    expect(desk.getFamily("42101-1234567-1")).toBeDefined();
  });

  it("R2-b: CNIC without dashes is refused", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({
      name: "Rashid Ali",
      cnic: "4210112345671",
      phone: "03001234567",
      area: "Orangi",
      members: 4,
      income: 20000,
    });

    expect(result.ok).toBe(false);
    expect(desk.getFamily("4210112345671")).toBeUndefined();
  });

  it("R2-c: CNIC with leading or trailing spaces is refused", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({
      name: "Rashid Ali",
      cnic: " 42101-1234567-1 ",
      phone: "03001234567",
      area: "Orangi",
      members: 4,
      income: 20000,
    });

    expect(result.ok).toBe(false);
    expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
  });

  it("R3-a: phone with 10 digits is refused", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({
      name: "Rashid Ali",
      cnic: "42101-1111111-1",
      phone: "0300123456",
      area: "Orangi",
      members: 4,
      income: 20000,
    });

    expect(result.ok).toBe(false);
    expect(desk.getFamily("42101-1111111-1")).toBeUndefined();
  });

  it("R3-b: phone with 12 digits is refused", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({
      name: "Rashid Ali",
      cnic: "42101-1111111-1",
      phone: "030012345678",
      area: "Orangi",
      members: 4,
      income: 20000,
    });

    expect(result.ok).toBe(false);
    expect(desk.getFamily("42101-1111111-1")).toBeUndefined();
  });

  it("R3-c: 11-digit phone not starting with 03 is refused", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({
      name: "Rashid Ali",
      cnic: "42101-1111111-1",
      phone: "02112345678",
      area: "Orangi",
      members: 4,
      income: 20000,
    });

    expect(result.ok).toBe(false);
    expect(desk.getFamily("42101-1111111-1")).toBeUndefined();
  });

  it("R4-a: family from one of the 5 allowed areas is accepted", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({
      name: "Sana Bibi",
      cnic: "42101-2222222-2",
      phone: "03111234567",
      area: "Naya Nazimabad",
      members: 3,
      income: 18000,
    });

    expect(result).toMatchObject({ ok: true, status: "eligible" });
  });

  it("R4-b: family from an unlisted area is refused", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({
      name: "Sana Bibi",
      cnic: "42101-2222222-2",
      phone: "03111234567",
      area: "Saddar",
      members: 3,
      income: 18000,
    });

    expect(result.ok).toBe(false);
    expect(desk.getFamily("42101-2222222-2")).toBeUndefined();
  });

  it("R5-a: family with 0 members (below minimum) is refused", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({
      name: "Tariq Mehmood",
      cnic: "42101-3333333-3",
      phone: "03211234567",
      area: "Korangi",
      members: 0,
      income: 0,
    });

    expect(result.ok).toBe(false);
    expect(desk.getFamily("42101-3333333-3")).toBeUndefined();
  });

  it("R5-b: family with 1 member (at minimum) is accepted", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({
      name: "Tariq Mehmood",
      cnic: "42101-3333333-3",
      phone: "03211234567",
      area: "Korangi",
      members: 1,
      income: 7000,
    });

    expect(result).toMatchObject({ ok: true, status: "eligible" });
  });

  it("R5-c: family with 20 members (at maximum) is accepted", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({
      name: "Tariq Mehmood",
      cnic: "42101-3333333-4",
      phone: "03211234567",
      area: "Korangi",
      members: 20,
      income: 100000,
    });

    expect(result).toMatchObject({ ok: true, status: "eligible" });
  });

  it("R5-d: family with 21 members (above maximum) is refused", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({
      name: "Tariq Mehmood",
      cnic: "42101-3333333-5",
      phone: "03211234567",
      area: "Korangi",
      members: 21,
      income: 100000,
    });

    expect(result.ok).toBe(false);
    expect(desk.getFamily("42101-3333333-5")).toBeUndefined();
  });

  it("R5-e: family with fractional 2.5 members is refused", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({
      name: "Tariq Mehmood",
      cnic: "42101-3333333-6",
      phone: "03211234567",
      area: "Korangi",
      members: 2.5,
      income: 15000,
    });

    expect(result.ok).toBe(false);
    expect(desk.getFamily("42101-3333333-6")).toBeUndefined();
  });

  it("R6-a: family with 0 monthly income is accepted as eligible", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({
      name: "Amina Khatoon",
      cnic: "42101-4444444-1",
      phone: "03331234567",
      area: "Lyari",
      members: 4,
      income: 0,
    });

    expect(result).toMatchObject({ ok: true, status: "eligible" });
  });

  it("R6-b: family with negative monthly income is refused", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({
      name: "Amina Khatoon",
      cnic: "42101-4444444-2",
      phone: "03331234567",
      area: "Lyari",
      members: 4,
      income: -500,
    });

    expect(result.ok).toBe(false);
    expect(desk.getFamily("42101-4444444-2")).toBeUndefined();
  });

  it("R6-c: family with decimal monthly income is refused", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({
      name: "Amina Khatoon",
      cnic: "42101-4444444-3",
      phone: "03331234567",
      area: "Lyari",
      members: 4,
      income: 15000.5,
    });

    expect(result.ok).toBe(false);
    expect(desk.getFamily("42101-4444444-3")).toBeUndefined();
  });

  it("R7-a: registering the same CNIC twice is refused and preserves original family", () => {
    const desk = createRationDesk();
    desk.registerFamily({
      name: "Rashid Ali",
      cnic: "42101-1234567-1",
      phone: "03001234567",
      area: "Orangi",
      members: 4,
      income: 20000,
    });

    const duplicate = desk.registerFamily({
      name: "Kamran Khan",
      cnic: "42101-1234567-1",
      phone: "03451234567",
      area: "Malir",
      members: 5,
      income: 25000,
    });

    expect(duplicate.ok).toBe(false);
    expect(desk.getFamily("42101-1234567-1")?.name).toBe("Rashid Ali");
    expect(desk.getFamily("42101-1234567-1")?.income).toBe(20000);
  });

  it("R8-a: income per person of exactly 8,000 is eligible", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({
      name: "Usman Tariq",
      cnic: "42101-5555555-1",
      phone: "03001234567",
      area: "Malir",
      members: 5,
      income: 40000,
    });

    expect(result).toMatchObject({ ok: true, status: "eligible" });
  });

  it("R8-b: income per person of 8,000.33 (just above 8,000) is review", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({
      name: "Usman Tariq",
      cnic: "42101-5555555-2",
      phone: "03001234567",
      area: "Malir",
      members: 3,
      income: 24001,
    });

    expect(result).toMatchObject({ ok: true, status: "review" });
  });

  it("R8-c: income per person of exactly 12,000 is review", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({
      name: "Usman Tariq",
      cnic: "42101-5555555-3",
      phone: "03001234567",
      area: "Malir",
      members: 5,
      income: 60000,
    });

    expect(result).toMatchObject({ ok: true, status: "review" });
  });

  it("R8-d: income per person of 12,000.25 (just above 12,000) is not_eligible", () => {
    const desk = createRationDesk();
    const result = desk.registerFamily({
      name: "Usman Tariq",
      cnic: "42101-5555555-4",
      phone: "03001234567",
      area: "Malir",
      members: 4,
      income: 48001,
    });

    expect(result).toMatchObject({ ok: true, status: "not_eligible" });
  });

  it("R9-a: maskCnic hides the middle 7 digits with asterisks", () => {
    expect(maskCnic("42101-1234567-1")).toBe("42101-*******-1");
  });

  it("R10-a: refused registration saves nothing and leaves existing data intact", () => {
    const desk = createRationDesk();
    desk.registerFamily({
      name: "Rashid Ali",
      cnic: "42101-1234567-1",
      phone: "03001234567",
      area: "Orangi",
      members: 4,
      income: 20000,
    });

    const invalid = desk.registerFamily({
      name: "Invalid Area Family",
      cnic: "42101-6666666-6",
      phone: "03001234567",
      area: "Clifton",
      members: 4,
      income: 20000,
    });

    expect(invalid.ok).toBe(false);
    expect(desk.getFamily("42101-6666666-6")).toBeUndefined();
    expect(desk.getFamily("42101-1234567-1")?.name).toBe("Rashid Ali");
  });
});
