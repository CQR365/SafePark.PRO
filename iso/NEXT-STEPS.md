# ISOhub: notes of what still needs to happen

Kept 30 Nov 2026 so the list survives between sessions. Nothing here has been applied to the live project.

## Deployment (do together, at the end)
1. Write and apply Firestore and Storage rules from `iso/FIRESTORE-RULES-LOG.md` (rows 1 to 26, Storage S1, S2, S3 and the new request-upload rule S4 described in the log).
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

## Built and pushed to `iso-module` (30 Nov 2026), all untested against live Firebase
Emailed-link respondent page (`isohub-respond.html`) for question sets (?s=), client questionnaires (?c=) and evidence requests (?r=); audit briefs per audit; audit programme (three-year, fixed months for Head Office Jan, Dive Feb, Vessels Apr, nine process audits, second visit for Dive and Vessels); roles and responsibilities (5.3) questions and process audit; vessel register with one-click load of the nine CrewSmart vessels; client questionnaires and customer satisfaction counters; monthly checks counter; setup checklist with % counter; three draft objectives (load button), readings screen, hours and incidents entry (AFR = injuries x 100,000 / hours, rolling 12 months, target 4.2), client score feeding its KPI; evidence map by clause with first-pass policy-to-clause mapping (`DOCCL` in isohub.html).

## Still to do
- Review the first-pass policy-to-clause mapping: each document now has a clause picker (Legal > Documents > Open), so correct the ticks there. Saving a document stores its clauses.
- Department names: Stephen confirmed to keep them as they are (the fixed months match on "office", "dive", "vessel" or "marine" in the name, so any name containing those words works).
- Add the other boats not on CrewSmart with + Add vessel. WBC3 is not tracked specially (Stephen, 30 Nov 2026: will review what is needed); use each vessel's certification and due date fields.
- Confirm the diving wording on the Intertek scope record (diving is inside scope and audited by Intertek, per Stephen).
- Agree objectives, scope and context with Jamie (draft objectives are loaded by a button in Certification > Objectives).
- Enter last year's AFR hours and injuries, and first client questionnaire results, so KPIs show readings.
- Simplify navigation for a single full user.
- Optional emailed-link agreement for Jamie (typed name and date) on objectives, scope and context.
- Automatic emails and reminders need an email service (Firebase Trigger Email extension, Blaze plan); until then the button opens your own mail app.
- User admin (members and roles); read-only view for the CB auditor (printed CB summary works now).
- Automatic weekly document scan (needs a decision on where text is held); optional per-organisation horizon scanning.
- CSS: raised buttons, bars, dialogs, tabs, print and tables done; only a final look on real data before launch.
- Long lists (7+ rows) now get a "Search this list..." box automatically (requests, findings, actions, documents, programme, objectives and so on). The legal register keeps its own filters.
- Failed saves, uploads, loads and sign-ins now show a plain-English message (permission, signed out, connection, quota) instead of a raw code; unhandled Firebase errors show a dismissable banner.

- Going live: see `iso/DEPLOY.md` (merge, Firebase console steps, rules to paste from `iso/rules/`, first run, and the phone test of the emailed links). Respondents can take photos and record or upload video; the pages work on phones and tablets.
- index.html: access code GSSPISOhub (any capitals) forks to isohub.html, like GSSADMIN25 does for SafeMarine. Live after the branch is merged.
