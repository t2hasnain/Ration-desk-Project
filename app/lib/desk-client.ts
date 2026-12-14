import type { DeskSnapshot, PublicSlip } from "@/lib/db";
import type { FamilyInput, Item, Status } from "@/lib/ration-desk";

export function getCurrentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

export async function fetchDeskSnapshot(
  month: string
): Promise<{ ok: true; snapshot: DeskSnapshot } | { ok: false; error: string }> {
  const res = await fetch(`/api/desk?month=${encodeURIComponent(month)}`, {
    cache: "no-store",
  });
  return res.json();
}

export async function apiRegisterFamily(
  input: FamilyInput,
  month: string
): Promise<
  | { ok: true; status: Status; snapshot: DeskSnapshot }
  | { ok: false; error: string }
> {
  const res = await fetch("/api/desk", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "registerFamily", input, month }),
  });
  return res.json();
}

export async function apiAddStock(
  item: string,
  quantity: number,
  month: string
): Promise<{ ok: true; snapshot: DeskSnapshot } | { ok: false; error: string }> {
  const res = await fetch("/api/desk", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "addStock", item, quantity, month }),
  });
  return res.json();
}

export async function apiDistribute(payload: {
  cnic?: string;
  familyId?: number;
  date: string;
}): Promise<
  | {
      ok: true;
      slip: string;
      package: Record<Item, number>;
      slipRecord: PublicSlip | null;
      snapshot: DeskSnapshot;
    }
  | { ok: false; error: string }
> {
  const res = await fetch("/api/desk", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "distribute", ...payload }),
  });
  return res.json();
}

export type StaffUser = {
  email: string;
  role: "supervisor" | "volunteer";
};

export async function fetchCurrentUser(): Promise<StaffUser | null> {
  try {
    const res = await fetch("/api/auth", { cache: "no-store" });
    const data = await res.json();
    return data.user ?? null;
  } catch {
    return null;
  }
}

export async function apiApproveFamily(
  familyId: number,
  month: string
): Promise<
  | { ok: true; approvedBy: string; snapshot: DeskSnapshot }
  | { ok: false; error: string }
> {
  const res = await fetch("/api/desk/approve", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ familyId, month }),
  });
  return res.json();
}
