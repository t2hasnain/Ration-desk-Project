import { NextResponse } from "next/server";
import {
  addStockWithRepo,
  createSupabaseRepository,
  distributeWithRepo,
  loadDeskSnapshot,
  registerFamilyWithRepo,
  resolveFamilyCnicById,
} from "@/lib/db";
import { getAuthenticatedStaff } from "@/lib/supabase-auth";

export const dynamic = "force-dynamic";

function defaultMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

export async function GET(request: Request) {
  try {
    const staff = await getAuthenticatedStaff();
    if (!staff) {
      return NextResponse.json(
        { ok: false, error: "Sign in is required." },
        { status: 401 }
      );
    }
    const { searchParams } = new URL(request.url);
    const month = searchParams.get("month") || defaultMonth();
    const snapshot = await loadDeskSnapshot(month);
    return NextResponse.json({ ok: true, snapshot });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load desk data.";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const staff = await getAuthenticatedStaff();
    if (!staff) {
      return NextResponse.json(
        { ok: false, error: "Sign in is required." },
        { status: 401 }
      );
    }
    const body = await request.json();
    const repo = createSupabaseRepository();

    if (body.action === "registerFamily") {
      const result = await registerFamilyWithRepo(repo, body.input);
      if (!result.ok) {
        return NextResponse.json(result, { status: 400 });
      }
      const snapshot = await loadDeskSnapshot(body.month || defaultMonth());
      return NextResponse.json({ ...result, snapshot });
    }

    if (body.action === "addStock") {
      const result = await addStockWithRepo(repo, body.item, Number(body.quantity));
      if (!result.ok) {
        return NextResponse.json(result, { status: 400 });
      }
      const snapshot = await loadDeskSnapshot(body.month || defaultMonth());
      return NextResponse.json({ ...result, snapshot });
    }

    if (body.action === "distribute") {
      let cnic = typeof body.cnic === "string" ? body.cnic.trim() : "";
      if (!cnic && typeof body.familyId === "number") {
        const resolved = await resolveFamilyCnicById(body.familyId);
        if (!resolved) {
          return NextResponse.json(
            { ok: false, error: "Selected family was not found." },
            { status: 400 }
          );
        }
        cnic = resolved;
      }

      const date = typeof body.date === "string" ? body.date : "";
      const result = await distributeWithRepo(repo, cnic, date);
      if (!result.ok) {
        return NextResponse.json(result, { status: 400 });
      }

      const month = date.slice(0, 7) || defaultMonth();
      const snapshot = await loadDeskSnapshot(month);
      const slipRecord = snapshot.slips.find((s) => s.slip === result.slip) ?? null;
      return NextResponse.json({ ...result, slipRecord, snapshot });
    }

    return NextResponse.json({ ok: false, error: "Unknown action." }, { status: 400 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Server error.";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
