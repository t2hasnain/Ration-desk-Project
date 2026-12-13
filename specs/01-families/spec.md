# Spec: Register families and decide eligibility

- Feature: 01 Families
- Status: Checked
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
Volunteers at the Karachi welfare desk currently record families in a paper register, which leads to duplicate entries and inconsistent eligibility checks. This feature lets volunteers register a family once, automatically determine whether the family is eligible, needs supervisor review, or is not eligible, and view registered families safely with masked identification numbers.

## 2. User stories
- As a desk volunteer, I want to register a family with its head-of-family details, size, and monthly income, so that the system immediately tells me whether the family is eligible, under review, or not eligible.
- As a desk volunteer, I want invalid or duplicate registrations to be refused with a clear message and nothing saved, so that our records stay accurate.
- As a welfare desk coordinator, I want every displayed CNIC to hide its middle digits, so that family privacy is protected on screen.

## 3. Rules
- R1: Every family registration must include a non-empty head-of-family name (blank or whitespace-only names are refused).
- R2: The CNIC must strictly follow the 15-character pattern of 5 digits, a dash, 7 digits, a dash, and 1 digit (such as 42101-1234567-1), with no extra spaces or letters.
- R3: The phone number must be exactly 11 digits and must start with 03 (such as 03001234567).
- R4: The family's residential area must be one of the five served areas: Naya Nazimabad, Orangi, Korangi, Lyari, or Malir.
- R5: The number of family members must be a whole number from 1 up to 20 inclusive.
- R6: The monthly income of the entire family must be a whole number of rupees aged 0 or above (0 is allowed for families with no current income; negative numbers and decimals are refused).
- R7: Each CNIC can only be registered once; attempting to register an existing CNIC a second time is refused.
- R8: Eligibility status is calculated from exact monthly income per person (total monthly income divided by family members, without rounding down):
  - Up to Rs 8,000 per person (8,000 or less): **eligible**
  - Above Rs 8,000 and up to Rs 12,000 per person: **review** (must wait for a supervisor check; cannot receive ration yet)
  - Above Rs 12,000 per person: **not eligible**
- R9: A full CNIC is never shown on screen; its middle 7 digits are always masked with asterisks like 42101-*******-1.
- R10: Whenever any input breaks a rule, the registration is refused with a clear, simple error message and nothing is saved.

## 4. Acceptance criteria
- R1-a: Given an empty desk, when a volunteer registers a family with an empty or spaces-only name `"   "`, CNIC `"42101-1111111-1"`, phone `"03001234567"`, area `"Orangi"`, 4 members, and income 20,000, then registration is refused with a clear message and nothing is saved.
- R2-a: Given an empty desk, when a volunteer registers `"Rashid Ali"` with valid CNIC `"42101-1234567-1"`, phone `"03001234567"`, area `"Orangi"`, 4 members, and income 20,000, then registration is accepted and the family is saved.
- R2-b: Given an empty desk, when a volunteer registers `"Rashid Ali"` with CNIC missing dashes `"4210112345671"`, phone `"03001234567"`, area `"Orangi"`, 4 members, and income 20,000, then registration is refused and nothing is saved.
- R2-c: Given an empty desk, when a volunteer registers `"Rashid Ali"` with spaces in CNIC `" 42101-1234567-1 "`, phone `"03001234567"`, area `"Orangi"`, 4 members, and income 20,000, then registration is refused and nothing is saved.
- R3-a: Given an empty desk, when a volunteer registers `"Rashid Ali"` with CNIC `"42101-1111111-1"` and a 10-digit phone `"0300123456"`, area `"Orangi"`, 4 members, and income 20,000, then registration is refused and nothing is saved.
- R3-b: Given an empty desk, when a volunteer registers `"Rashid Ali"` with CNIC `"42101-1111111-1"` and a 12-digit phone `"030012345678"`, area `"Orangi"`, 4 members, and income 20,000, then registration is refused and nothing is saved.
- R3-c: Given an empty desk, when a volunteer registers `"Rashid Ali"` with CNIC `"42101-1111111-1"` and an 11-digit phone starting with 02 (`"02112345678"`), area `"Orangi"`, 4 members, and income 20,000, then registration is refused and nothing is saved.
- R4-a: Given an empty desk, when a volunteer registers `"Sana Bibi"` with CNIC `"42101-2222222-2"`, phone `"03111234567"`, valid area `"Naya Nazimabad"`, 3 members, and income 18,000, then registration is accepted.
- R4-b: Given an empty desk, when a volunteer registers `"Sana Bibi"` with CNIC `"42101-2222222-2"`, phone `"03111234567"`, unlisted area `"Saddar"`, 3 members, and income 18,000, then registration is refused and nothing is saved.
- R5-a: Given an empty desk, when a volunteer registers `"Tariq Mehmood"` with CNIC `"42101-3333333-3"`, phone `"03211234567"`, area `"Korangi"`, 0 members (just below minimum), and income 0, then registration is refused and nothing is saved.
- R5-b: Given an empty desk, when a volunteer registers `"Tariq Mehmood"` with CNIC `"42101-3333333-3"`, phone `"03211234567"`, area `"Korangi"`, 1 member (at minimum limit), and income 7,000, then registration is accepted as eligible.
- R5-c: Given an empty desk, when a volunteer registers `"Tariq Mehmood"` with CNIC `"42101-3333333-4"`, phone `"03211234567"`, area `"Korangi"`, 20 members (at maximum limit), and income 100,000, then registration is accepted as eligible.
- R5-d: Given an empty desk, when a volunteer registers `"Tariq Mehmood"` with CNIC `"42101-3333333-5"`, phone `"03211234567"`, area `"Korangi"`, 21 members (just above maximum), and income 100,000, then registration is refused and nothing is saved.
- R5-e: Given an empty desk, when a volunteer registers `"Tariq Mehmood"` with CNIC `"42101-3333333-6"`, phone `"03211234567"`, area `"Korangi"`, 2.5 members (non-whole number), and income 15,000, then registration is refused and nothing is saved.
- R6-a: Given an empty desk, when a volunteer registers `"Amina Khatoon"` with CNIC `"42101-4444444-1"`, phone `"03331234567"`, area `"Lyari"`, 4 members, and income 0 (at minimum whole-rupee income), then registration is accepted with status eligible.
- R6-b: Given an empty desk, when a volunteer registers `"Amina Khatoon"` with CNIC `"42101-4444444-2"`, phone `"03331234567"`, area `"Lyari"`, 4 members, and negative income -500, then registration is refused and nothing is saved.
- R6-c: Given an empty desk, when a volunteer registers `"Amina Khatoon"` with CNIC `"42101-4444444-3"`, phone `"03331234567"`, area `"Lyari"`, 4 members, and decimal income 15000.5, then registration is refused and nothing is saved.
- R7-a: Given `"Rashid Ali"` is already registered with CNIC `"42101-1234567-1"` and income 20,000, when someone tries to register `"Kamran Khan"` with the same CNIC `"42101-1234567-1"`, phone `"03451234567"`, area `"Malir"`, 5 members, and income 25,000, then the second registration is refused and the original family record for `"Rashid Ali"` does not change.
- R8-a: Given a family of 5 with monthly income 40,000 (exactly Rs 8,000 per person, at the eligible limit), when it is registered, then its status is eligible.
- R8-b: Given a family of 3 with monthly income 24,001 (Rs 8,000.33 per person, just above Rs 8,000), when it is registered, then its status is review.
- R8-c: Given a family of 5 with monthly income 60,000 (exactly Rs 12,000 per person, at the review limit), when it is registered, then its status is review.
- R8-d: Given a family of 4 with monthly income 48,001 (Rs 12,000.25 per person, just above Rs 12,000), when it is registered, then its status is not eligible.
- R9-a: Given CNIC `"42101-1234567-1"`, when it is masked for display, then it is shown as `"42101-*******-1"`.
- R10-a: Given one valid family is already saved, when a new family submission fails validation (such as invalid area `"Clifton"`), then an error message is returned, the invalid family is not saved, and the previously saved family remains intact.

## 5. Edge cases
- Fractional per-person income such as Rs 24,001 across 3 members equals Rs 8,000.33, which exceeds Rs 8,000 and must be placed in **review** (exact division is used, never rounded down to 8,000).
- A family with Rs 0 monthly income (for example, an unemployed household) is accepted as a valid whole number and receives **eligible** status (`0 / members = 0`).
- Leading or trailing spaces in a CNIC (such as `" 42101-1234567-1 "`) or phone number (such as `" 03001234567 "`) are refused rather than silently guessed, while a head-of-family name consisting only of spaces is refused.
- Registering a family in one desk session never affects another separate desk instance.

## 6. Not included
- Editing or updating a family's details after registration.
- Deleting or archiving a registered family.
- Approving a `"review"` family (handled only in Optional Level 3 by a supervisor).
- Sending SMS or WhatsApp confirmation messages to the family's phone number.

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| What status do exact boundary values Rs 8,000 and Rs 12,000 per person get, and what about Rs 8,000.33? | Exactly Rs 8,000 per person is eligible ("up to Rs 8,000"). Rs 8,000.33 is more than 8,000, so it goes to review. Exactly Rs 12,000 per person is review ("up to Rs 12,000"), and anything above 12,000 is not eligible. |
| Is a monthly family income of Rs 0 allowed? | Yes. If a family currently earns 0 rupees, 0 is a valid whole number and they are eligible. Negative numbers and decimals are refused. |
| Should a CNIC with spaces around or inside it be accepted? | No. The volunteer must enter the exact `5-7-1` format like `42101-1234567-1` without spaces. |
| Are `"not eligible"` families still saved in the register? | Yes. Valid registrations for eligible, review, and not-eligible families are all saved so the desk has a record of their decision and the same CNIC cannot re-apply with different numbers. |

## 8. Change log
- v1 (2026-12-12): first version
