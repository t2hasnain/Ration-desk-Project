import type { Family } from "./ration-desk";

export type UserRole = "supervisor" | "volunteer";

export type ApprovalCheckResult =
  | { ok: true; approvedBy: string }
  | { ok: false; status: 400 | 401 | 403; error: string };

export function parseSupervisorEmails(supervisorsEnv: string | undefined): string[] {
  if (!supervisorsEnv) return [];
  return supervisorsEnv
    .split(",")
    .map((entry) => entry.trim().toLowerCase())
    .filter((entry) => entry.length > 0);
}

/** Returns true only when the signed-in email matches SUPERVISOR_EMAILS (case-insensitive). */
export function canApprove(
  email: string | null | undefined,
  supervisorsEnv: string | undefined
): boolean {
  if (!email || !email.trim()) return false;
  const normalized = email.trim().toLowerCase();
  return parseSupervisorEmails(supervisorsEnv).includes(normalized);
}

export function getUserRole(email: string, supervisorsEnv?: string): UserRole {
  return canApprove(email, supervisorsEnv) ? "supervisor" : "volunteer";
}

/** Server-side validation for approving a "review" family into "eligible". */
export function validateFamilyApproval(
  family: Family | undefined,
  actorEmail: string | null | undefined,
  supervisorsEnv?: string
): ApprovalCheckResult {
  if (!actorEmail || !actorEmail.trim()) {
    return { ok: false, status: 401, error: "Sign in is required to approve a family." };
  }
  if (!canApprove(actorEmail, supervisorsEnv)) {
    return {
      ok: false,
      status: 403,
      error: "Only a supervisor can approve a family under review.",
    };
  }
  if (!family) {
    return { ok: false, status: 400, error: "Family not found." };
  }
  if (family.status !== "review") {
    return {
      ok: false,
      status: 400,
      error: `Only families with status "review" can be approved (current status: ${family.status}).`,
    };
  }
  return { ok: true, approvedBy: actorEmail.trim().toLowerCase() };
}
