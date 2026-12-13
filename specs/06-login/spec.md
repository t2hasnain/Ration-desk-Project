# Spec: Staff sign-in and supervisor approval roles

- Feature: 06 Login and roles (Level 3)
- Status: Checked
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
Because the welfare desk live link is public on the internet, anonymous visitors must not be able to view or change family records, and regular volunteers must not approve borderline `"review"` cases on their own. This feature requires staff to sign in with email and password, distinguishes volunteers from supervisors, and lets only a signed-in supervisor approve `"review"` families on the server while recording who approved them.

## 2. User stories
- As a welfare desk coordinator, I want every desk screen protected behind email-and-password sign-in, so that anonymous visitors cannot read or alter family and stock records.
- As a desk volunteer, I want to see my signed-in identity and role at the top of every screen and sign out when leaving the desk, so that another staff member knows whose account is active.
- As a supervisor, I want to approve a `"review"` family so its status becomes **eligible** with my identity recorded as the approver, allowing that family to receive monthly ration.
- As a security reviewer, I want the server itself to reject approval requests from volunteers or signed-out callers, so that hiding a button on screen is never our only protection.

## 3. Rules
- A1: Staff can sign up, sign in, and sign out using an email address and password.
- A2: Every desk screen and server action except sign-in and sign-up requires an active signed-in user; signed-out visitors are redirected to the sign-in screen and signed-out server requests are refused.
- A3: Staff accounts have one of two roles: if the signed-in user's email matches the configured list of supervisor emails (matched case-insensitively, ignoring surrounding spaces), their role is **supervisor**; every other signed-in user is a **volunteer**.
- A4: Only a **supervisor** can approve a family whose current status is **review** (and any supervisor-gated client-change action); on approval, the family's status changes to **eligible** and the supervisor's own signed-in identity is permanently recorded on that family's record.
- A5: Attempting to approve an unregistered CNIC, a family already **eligible**, or a family marked **not eligible** is refused and changes nothing.
- A6: The server verifies the caller's signed-in session and supervisor role on every approval request; if a volunteer calls the server directly (even bypassing the screen), the server refuses the action and changes nothing.
- A7: Every authenticated page displays who is currently signed in alongside their role (`Supervisor` or `Volunteer`) and a Sign Out action.

## 4. Acceptance criteria
- A1-a: Given a new staff member with email `"volunteer1@rationdesk.org"` and a valid password, when they sign up, sign out, and sign back in with the same credentials, then they gain access to the desk screens.
- A2-a: Given a visitor who is signed out, when they try to open Families, Stock, Distribution, or Monthly Report, then they are sent to the sign-in screen instead of seeing desk data.
- A2-b: Given a caller with no active session, when they send a direct request to register, distribute, or approve on the server, then the server refuses the request as unauthorized and changes nothing.
- A3-a: Given the configured supervisor list is `"lead@rationdesk.org, supervisor2@rationdesk.org"`, when `"Supervisor2@RationDesk.org"` signs in, then their role is recognized as **supervisor** and they are allowed to approve review cases.
- A3-b: Given the configured supervisor list is `"lead@rationdesk.org"`, when `"ali.volunteer@rationdesk.org"` signs in, then their role is **volunteer** and they are not allowed to approve review cases.
- A3-c: Given the configured supervisor list is empty `""`, when `"ali.volunteer@rationdesk.org"` signs in, then their role defaults safely to **volunteer** and they are not allowed to approve review cases.
- A4-a: Given `"Bilal Ahmed"` (`"42101-2222222-1"`, 4 members, income 40,000) is registered with status **review**, when signed-in supervisor `"lead@rationdesk.org"` approves `"42101-2222222-1"`, then `"Bilal Ahmed"` becomes **eligible**, `"lead@rationdesk.org"` is saved as the approver, and `"Bilal Ahmed"` can now receive monthly ration.
- A5-a: Given `"Zafar Iqbal"` (`"42101-5555555-5"`) has status **not eligible**, when signed-in supervisor `"lead@rationdesk.org"` tries to approve `"42101-5555555-5"`, then it is refused because only `"review"` families can be approved, and status stays **not eligible**.
- A5-b: Given CNIC `"42101-9999999-9"` is not registered, when signed-in supervisor `"lead@rationdesk.org"` tries to approve it, then it is refused and nothing is saved.
- A6-a: Given `"Bilal Ahmed"` (`"42101-2222222-1"`) has status **review**, when signed-in volunteer `"ali.volunteer@rationdesk.org"` sends a direct approval request to the server, then the server refuses with a forbidden error, status remains **review**, and no approver is recorded.
- A7-a: Given `"lead@rationdesk.org"` is signed in, when any desk page renders, then the header displays `"lead@rationdesk.org"` (or display name), role `"Supervisor"`, and a working Sign Out button.

## 5. Edge cases
- Supervisor email comparison ignores uppercase/lowercase differences and accidental spaces around commas in the configured supervisor list (for example, `" Lead@RationDesk.org , boss@rationdesk.org "`).
- Approving a `"review"` family that was already approved once is refused cleanly because its status is already **eligible**, preserving the original approver record.
- Approver identity always comes from the server-verified signed-in session, never from a text field sent by the browser, so a user cannot spoof another supervisor's name.

## 6. Not included
- Social OAuth logins (Google/GitHub) or SMS one-time passwords.
- An in-app admin panel to edit the supervisor email list (managed strictly via environment settings).
- Demoting an already eligible family back to review or not eligible.

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| How do we decide who is a supervisor versus a volunteer? | Supervisor email addresses are listed in an environment setting outside the code. Anyone whose signed-in email is in that list is a supervisor; everyone else is a volunteer. |
| Can a supervisor approve a `"not eligible"` family too, or only `"review"` families? | Only `"review"` families (and any specific action a client change marks as needing a supervisor). Families above Rs 12,000 per person remain not eligible. |
| Is hiding the Approve button from volunteers enough? | No. The server must check the signed-in user's role and refuse any volunteer request directly. |

## 8. Change log
- v1 (2026-12-12): first version (Supabase Auth email/password login and supervisor roles)
