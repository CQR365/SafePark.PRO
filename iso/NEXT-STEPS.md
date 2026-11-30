# ISOhub: notes of what still needs to happen

Kept 30 Nov 2026 so the list survives between sessions. Nothing here has been applied to the live project.

## Deployment (do together, at the end)
1. Write and apply Firestore and Storage rules from `iso/FIRESTORE-RULES-LOG.md` (rows 1 to 23, Storage S1 and S2).
2. Enable Email/Password sign-in in Firebase Auth.
3. Create the first `iso_orgs` and `iso_members` documents by hand (owner for Stephen only; respondents do not need accounts).
4. Merge the `iso-module` branch so the weekly horizon sync workflow can run, then run it once by hand.
5. In Setup: add the Head Office, Dive and Vessels departments, set the cycle start as 25 October 2024 and press auto-create.
6. As owner: Load GSSP register, then Load GSSP policies.

## Content still to come
- Pandemic policy (not yet written); the other new documents being worked on in other chats.
- Attach policy PDFs to the document register (or build a bulk upload).
- Confirm POL 25 ("non sig") status: In force or Draft.
- Verify the ISO 14001 and 45001 clause lists.
- Re-tag the ISM Code and MARPOL entries as International; add links for the Nigerian NESREA and EIA Acts.
- Agree context and interested parties, scope and objectives with top management (in that order).

## Build still to do
- Same emailed-link method for evidence requests (`iso_requests`), and optionally for top management agreement of objectives, scope and context (typed name and date recorded).
- Simplify navigation for a single full user; no "my tasks" page is needed because respondents use emailed links.
- Automatic emails (send on submit, reminders when overdue) need an email service: Firebase Trigger Email extension, which requires the Blaze plan. Until then the button opens your own mail app.
- Evidence map by clause.
- Setup progress checklist.
- Email reminders and notifications.
- User admin (members and roles).
- Read-only view for the certification body auditor (printed CB summary works now; a guest link is optional).
- Automatic weekly document scan (needs a decision on where text is held).
- Optional per-organisation horizon scanning.
