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
  const parts = cnic.split("-");
  if (parts.length !== 3) return cnic;
  return `${parts[0]}-*******-${parts[2]}`;
}

type Distribution = {
  slip: string;
  cnic: string;
  date: string;
  month: string;
  area: string;
  packageSize: "Small" | "Large";
  package: Record<Item, number>;
};

type InternalState = {
  families: Family[];
  stock: Record<Item, number>;
  distributions: Distribution[];
  lastSlip: number;
};

/** Monthly ration package for families of 1 to 4 members (R13). */
export const SMALL_PACKAGE: Record<Item, number> = { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 };

/** Monthly ration package for families of 5 or more members (R13). */
export const LARGE_PACKAGE: Record<Item, number> = { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 };

/** An item is running low when stock is below 2 Large packages (R14). */
export const LOW_STOCK_LIMITS: Record<Item, number> = {
  flour: LARGE_PACKAGE.flour * 2,
  rice: LARGE_PACKAGE.rice * 2,
  sugar: LARGE_PACKAGE.sugar * 2,
  oil: LARGE_PACKAGE.oil * 2,
  daal: LARGE_PACKAGE.daal * 2,
};

function createEmptyStock(): Record<Item, number> {
  return { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 };
}

function cloneState(saved?: DeskData): InternalState {
  if (!saved || typeof saved !== "object") {
    return {
      families: [],
      stock: createEmptyStock(),
      distributions: [],
      lastSlip: 0,
    };
  }
  const s = saved as Partial<InternalState>;
  return {
    families: Array.isArray(s.families) ? s.families.map((f) => ({ ...f })) : [],
    stock: { ...createEmptyStock(), ...(s.stock ?? {}) },
    distributions: Array.isArray(s.distributions) ? [...s.distributions] : [],
    lastSlip: typeof s.lastSlip === "number" ? s.lastSlip : 0,
  };
}

const CNIC_PATTERN = /^\d{5}-\d{7}-\d$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const PHONE_PATTERN = /^03\d{9}$/;

function validateFamilyInput(
  input: FamilyInput,
  existingFamilies: Family[]
): string | null {
  if (!input.name || input.name.trim().length === 0) {
    return "Head of family name is required.";
  }
  if (!CNIC_PATTERN.test(input.cnic)) {
    return "CNIC must match 5 digits, dash, 7 digits, dash, 1 digit (e.g. 42101-1234567-1).";
  }
  if (!PHONE_PATTERN.test(input.phone)) {
    return "Phone must be 11 digits starting with 03 (e.g. 03001234567).";
  }
  if (!AREAS.includes(input.area as Area)) {
    return `Area must be one of: ${AREAS.join(", ")}.`;
  }
  if (!Number.isInteger(input.members) || input.members < 1 || input.members > 20) {
    return "Family members must be a whole number from 1 to 20.";
  }
  if (!Number.isInteger(input.income) || input.income < 0) {
    return "Monthly income must be a whole number of rupees (0 or more).";
  }
  if (existingFamilies.some((f) => f.cnic === input.cnic)) {
    return "A family with this CNIC is already registered.";
  }
  return null;
}

function calculateEligibility(income: number, members: number): Status {
  if (income <= 8000 * members) return "eligible";
  if (income <= 12000 * members) return "review";
  return "not_eligible";
}

/**
 * Makes a desk. With saved data (from getData), it continues from that data.
 * Each desk keeps its own data: two desks never share families, stock or slips.
 */
export function createRationDesk(saved?: DeskData): RationDesk {
  const state = cloneState(saved);

  return {
    registerFamily(input: FamilyInput): Result<{ status: Status }> {
      const error = validateFamilyInput(input, state.families);
      if (error) {
        return { ok: false, error };
      }

      const status = calculateEligibility(input.income, input.members);
      state.families.push({ ...input, name: input.name.trim(), status });
      return { ok: true, status };
    },
    getFamily(cnic: string): Family | undefined {
      const found = state.families.find((f) => f.cnic === cnic);
      return found ? { ...found } : undefined;
    },
    addStock(item: string, quantity: number): Result {
      if (!ITEMS.includes(item as Item)) {
        return { ok: false, error: `Unknown item. Choose one of: ${ITEMS.join(", ")}.` };
      }
      if (!Number.isInteger(quantity) || quantity <= 0) {
        return { ok: false, error: "Quantity must be a whole number above 0." };
      }
      state.stock[item as Item] += quantity;
      return { ok: true };
    },
    getStock(): Record<Item, number> {
      return { ...state.stock };
    },
    getLowStockItems(): Item[] {
      return ITEMS.filter((item) => state.stock[item] < LOW_STOCK_LIMITS[item]);
    },
    distribute(
      cnic: string,
      date: string
    ): Result<{ slip: string; package: Record<Item, number> }> {
      if (!DATE_PATTERN.test(date) || Number.isNaN(Date.parse(date))) {
        return { ok: false, error: "Date must look like 2026-12-14." };
      }
      const family = state.families.find((f) => f.cnic === cnic);
      if (!family) {
        return { ok: false, error: "This CNIC is not registered." };
      }
      if (family.status === "review") {
        return { ok: false, error: "This family is under review and cannot get ration yet." };
      }
      if (family.status === "not_eligible") {
        return { ok: false, error: "This family is not eligible for ration." };
      }
      const month = date.slice(0, 7);
      if (state.distributions.some((d) => d.cnic === cnic && d.month === month)) {
        return { ok: false, error: `This family already received ration in ${month}.` };
      }
      const packageSize = family.members <= 4 ? "Small" : "Large";
      const pack = { ...(packageSize === "Small" ? SMALL_PACKAGE : LARGE_PACKAGE) };
      const short = ITEMS.filter((item) => state.stock[item] < pack[item]);
      if (short.length > 0) {
        return { ok: false, error: `Not enough stock for: ${short.join(", ")}.` };
      }

      for (const item of ITEMS) {
        state.stock[item] -= pack[item];
      }
      state.lastSlip += 1;
      const slip = `SLIP-${String(state.lastSlip).padStart(4, "0")}`;
      state.distributions.push({
        slip,
        cnic,
        date,
        month,
        area: family.area,
        packageSize,
        package: pack,
      });
      return { ok: true, slip, package: { ...pack } };
    },
    getMonthlyReport(month: string): MonthlyReport {
      const inMonth = state.distributions.filter((d) => d.month === month);
      const byArea = Object.fromEntries(AREAS.map((a) => [a, 0])) as Record<Area, number>;
      const stockUsed = createEmptyStock();
      for (const d of inMonth) {
        byArea[d.area as Area] += 1;
        for (const item of ITEMS) {
          stockUsed[item] += d.package[item];
        }
      }
      const servedCnics = new Set(inMonth.map((d) => d.cnic));
      const notServed = state.families
        .filter((f) => f.status === "eligible" && !servedCnics.has(f.cnic))
        .map((f) => f.cnic);
      return { familiesServed: servedCnics.size, byArea, stockUsed, notServed };
    },
    getData(): DeskData {
      return cloneState(state);
    },
  };
}
