import { NextResponse } from "next/server";
import { validateFamilyApproval } from "@/lib/auth-roles";
import {
  getFamilyRowById,
  loadDeskSnapshot,
  markFamilyApprovedInDb,
} from "@/lib/db";
import { getAuthenticatedStaff } from "@/lib/supabase-auth";

export const dynamic = "force-dynamic";

function defaultMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

export async function POST(request: Request) {
  try {
    const staff = await getAuthenticatedStaff();
    const body = await request.json();
    const familyId = Number(body.familyId);
    const row = Number.isInteger(familyId) ? await getFamilyRowById(familyId) : null;

    const check = validateFamilyApproval(
      row
        ? {
            name: row.name,
            cnic: row.cnic,
            phone: row.phone,
            area: row.area,
            members: row.members,
            income: row.income,
            status: row.status,
          }
        : undefined,
      staff?.email ?? null,
      process.env.SUPERVISOR_EMAILS
    );

    if (!check.ok) {
      return NextResponse.json(
        { ok: false, error: check.error },
        { status: check.status }
      );
    }

    await markFamilyApprovedInDb(familyId, check.approvedBy);
    const snapshot = await loadDeskSnapshot(body.month || defaultMonth());
    return NextResponse.json({
      ok: true,
      approvedBy: check.approvedBy,
      snapshot,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to approve family.";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
