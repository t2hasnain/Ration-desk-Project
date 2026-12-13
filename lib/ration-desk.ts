/**
 * Ration Desk: the business rules.
 *
 * This file is the "contract". The lead's hidden tests call these exact names,
 * so keep every name, input and output below. You build the insides.
 *
 * Rules for this file:
 * - Only rules and data here. No React, no page code, no localStorage, no database.
 * - Every function returns a result. It never shows anything on the screen.
 */

export const AREAS = ["Naya Nazimabad", "Orangi", "Korangi", "Lyari", "Malir"] as const;
export const ITEMS = ["flour", "rice", "sugar", "oil", "daal"] as const;

export type Area = (typeof AREAS)[number];
export type Item = (typeof ITEMS)[number];
export type Status = "eligible" | "review" | "not_eligible";

/** What the volunteer types when registering a family. */
export type FamilyInput = {
  name: string;
  cnic: string; // like "42101-1234567-1"
  phone: string; // like "03001234567"
  area: string;
  members: number;
  income: number; // monthly income of the whole family, in rupees
};

export type Family = FamilyInput & { status: Status };

/** Every action returns { ok: true, ... } or { ok: false, error: "clear message" }. */
export type Fail = { ok: false; error: string };
export type Result<T = object> = ({ ok: true } & T) | Fail;

export type MonthlyReport = {
  familiesServed: number;
  byArea: Record<Area, number>; // every area, 0 if nobody was served there
  stockUsed: Record<Item, number>; // every item, 0 if none was used
  notServed: string[]; // CNICs of eligible families not served in this month, in the order they were registered
};

/** All saved data. The page saves this (for example in localStorage) and gives it back next time. */
export type DeskData = unknown;

export type RationDesk = {
  registerFamily(input: FamilyInput): Result<{ status: Status }>;
  getFamily(cnic: string): Family | undefined;
  addStock(item: string, quantity: number): Result;
  getStock(): Record<Item, number>;
  getLowStockItems(): Item[];
  distribute(cnic: string, date: string): Result<{ slip: string; package: Record<Item, number> }>; // date like "2026-12-14"
  getMonthlyReport(month: string): MonthlyReport; // month like "2026-12"
  getData(): DeskData;
};

/** Hides the middle of a CNIC: "42101-1234567-1" becomes "42101-*******-1". */
export function maskCnic(cnic: string): string {
  return cnic.replace(/^(\d{5})-\d{7}-(\d)$/, "$1-*******-$2");
}

/**
 * Makes a desk. With saved data (from getData), it continues from that data.
 * Each desk keeps its own data: two desks never share families, stock or slips.
 */
export function createRationDesk(saved?: DeskData): RationDesk {
  const savedData =
    saved && typeof saved === "object" ? (saved as Record<string, unknown>) : {};
  const families = Array.isArray(savedData.families)
    ? (savedData.families as Family[]).map((family) => ({ ...family }))
    : [];
  const stock = Object.fromEntries(
    ITEMS.map((item) => {
      const savedStock =
        savedData.stock && typeof savedData.stock === "object"
          ? (savedData.stock as Record<string, unknown>)[item]
          : undefined;
      return [item, typeof savedStock === "number" ? savedStock : 0];
    }),
  ) as Record<Item, number>;
  const distributions = Array.isArray(savedData.distributions)
    ? [...savedData.distributions]
    : [];
  const lastSlip = typeof savedData.lastSlip === "number" ? savedData.lastSlip : 0;

  return {
    registerFamily(input) {
      if (typeof input.name !== "string" || input.name.trim() === "") {
        return { ok: false, error: "Head of family name is required." };
      }
      if (!/^\d{5}-\d{7}-\d$/.test(input.cnic)) {
        return { ok: false, error: "CNIC must be in the format 12345-1234567-1." };
      }
      if (!/^03\d{9}$/.test(input.phone)) {
        return { ok: false, error: "Phone number must be 11 digits and start with 03." };
      }
      if (!AREAS.includes(input.area as Area)) {
        return { ok: false, error: "Select a valid residential area." };
      }
      if (!Number.isInteger(input.members) || input.members < 1 || input.members > 20) {
        return { ok: false, error: "Family members must be a whole number from 1 to 20." };
      }
      if (!Number.isInteger(input.income) || input.income < 0) {
        return { ok: false, error: "Monthly income must be a whole number of 0 or more." };
      }
      if (families.some((family) => family.cnic === input.cnic)) {
        return { ok: false, error: "A family with this CNIC is already registered." };
      }

      const status: Status =
        input.income <= 8000 * input.members
          ? "eligible"
          : input.income <= 12000 * input.members
            ? "review"
            : "not_eligible";
      families.push({ ...input, status });
      return { ok: true, status };
    },
    getFamily(cnic) {
      const family = families.find((entry) => entry.cnic === cnic);
      return family ? { ...family } : undefined;
    },
    addStock() {
      throw new Error("Not built yet");
    },
    getStock() {
      throw new Error("Not built yet");
    },
    getLowStockItems() {
      throw new Error("Not built yet");
    },
    distribute() {
      throw new Error("Not built yet");
    },
    getMonthlyReport() {
      throw new Error("Not built yet");
    },
    getData() {
      return {
        families: families.map((family) => ({ ...family })),
        stock: { ...stock },
        distributions: [...distributions],
        lastSlip,
      };
    },
  };
}
