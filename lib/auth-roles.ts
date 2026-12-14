import type { Family } from "./ration-desk";

export type UserRole = "supervisor" | "volunteer";

export type ApprovalCheckResult =
  | { ok: true; approvedBy: string }
  | { ok: false; status: 400 | 401 | 403; error: string };

export function canApprove(
  _email: string | null | undefined,
  _supervisorsEnv: string | undefined
): boolean {
  throw new Error("Not built yet");
}

export function getUserRole(
  _email: string,
  _supervisorsEnv?: string
): UserRole {
  throw new Error("Not built yet");
}

export function validateFamilyApproval(
  _family: Family | undefined,
  _actorEmail: string | null | undefined,
  _supervisorsEnv?: string
): ApprovalCheckResult {
  throw new Error("Not built yet");
}
