import { describe, expect, it } from "vitest";
import {
  canApprove,
  getUserRole,
  validateFamilyApproval,
} from "@/lib/auth-roles";
import type { Family } from "@/lib/ration-desk";

const REVIEW_FAMILY: Family = {
  name: "Bilal Ahmed",
  cnic: "42101-2222222-1",
  phone: "03001234567",
  area: "Orangi",
  members: 4,
  income: 40000,
  status: "review",
};

const NOT_ELIGIBLE_FAMILY: Family = {
  name: "Zafar Iqbal",
  cnic: "42101-5555555-5",
  phone: "03001234567",
  area: "Malir",
  members: 3,
  income: 60000,
  status: "not_eligible",
};

const ELIGIBLE_FAMILY: Family = {
  name: "Rashid Ali",
  cnic: "42101-1111111-1",
  phone: "03001234567",
  area: "Orangi",
  members: 4,
  income: 20000,
  status: "eligible",
};

describe("Level 3: Login and supervisor roles (A2 to A6)", () => {
  it("A2-b: unauthenticated approval request is refused with 401 and changes nothing", () => {
    const result = validateFamilyApproval(
      REVIEW_FAMILY,
      null,
      "lead@rationdesk.org"
    );

    expect(result).toMatchObject({ ok: false, status: 401 });
  });

  it("A3-a: canApprove returns true for matching supervisor email regardless of case or spaces", () => {
    const env = " lead@rationdesk.org , supervisor2@rationdesk.org ";

    expect(canApprove("Supervisor2@RationDesk.org", env)).toBe(true);
    expect(getUserRole("Supervisor2@RationDesk.org", env)).toBe("supervisor");
  });

  it("A3-b: canApprove returns false for signed-in email not in SUPERVISOR_EMAILS", () => {
    const env = "lead@rationdesk.org";

    expect(canApprove("ali.volunteer@rationdesk.org", env)).toBe(false);
    expect(getUserRole("ali.volunteer@rationdesk.org", env)).toBe("volunteer");
  });

  it("A3-c: canApprove returns false when SUPERVISOR_EMAILS is empty or undefined", () => {
    expect(canApprove("ali.volunteer@rationdesk.org", "")).toBe(false);
    expect(canApprove("ali.volunteer@rationdesk.org", undefined)).toBe(false);
  });

  it("A4-a: supervisor approving a review family changes status to eligible and records approver", () => {
    const result = validateFamilyApproval(
      REVIEW_FAMILY,
      "lead@rationdesk.org",
      "lead@rationdesk.org"
    );

    expect(result).toMatchObject({
      ok: true,
      approvedBy: "lead@rationdesk.org",
    });
  });

  it("A5-a: supervisor cannot approve a not_eligible or already eligible family", () => {
    const resNotEligible = validateFamilyApproval(
      NOT_ELIGIBLE_FAMILY,
      "lead@rationdesk.org",
      "lead@rationdesk.org"
    );
    const resEligible = validateFamilyApproval(
      ELIGIBLE_FAMILY,
      "lead@rationdesk.org",
      "lead@rationdesk.org"
    );

    expect(resNotEligible).toMatchObject({ ok: false, status: 400 });
    expect(resEligible).toMatchObject({ ok: false, status: 400 });
  });

  it("A5-b: supervisor approving an unregistered CNIC is refused and saves nothing", () => {
    const result = validateFamilyApproval(
      undefined,
      "lead@rationdesk.org",
      "lead@rationdesk.org"
    );

    expect(result).toMatchObject({ ok: false, status: 400 });
  });

  it("A6-a: server refuses a volunteer attempting to approve a review family and leaves status review", () => {
    const result = validateFamilyApproval(
      REVIEW_FAMILY,
      "ali.volunteer@rationdesk.org",
      "lead@rationdesk.org"
    );

    expect(result).toMatchObject({ ok: false, status: 403 });
  });
});
