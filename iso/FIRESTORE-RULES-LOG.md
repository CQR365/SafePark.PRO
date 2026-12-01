# ISOhub.PRO — Firestore and Storage rules log

Purpose: one running list of every rule change the ISO module needs, so rules are updated ONCE at the end of the build.
Nothing in this module can save or read data until these are applied in the Firebase console (project `safepark-pro`).
Status values: PLANNED (in design) / BUILT (code written, uses this path) / RULE NEEDED (confirm before publish).

Last updated: 30 Nov 2026

## Roles used by the rules
- `owner`: platform owner (you). Everything an auditor can do, plus publishing the shared legal library and horizon scan. Treated as staff by the app.
- `auditor`: reads and writes across the organisations it is assigned to.
- `admin`: client admin, full access inside its own organisation.
- `dept`: department user, sees and answers only requests for its own department(s).
- Membership record: `iso_members/{uid}` = { orgIds[], role, departments[] }. Rules read this document to decide access.

## Firestore collections
| # | Collection | Purpose | Read | Write | Status |
|---|------------|---------|------|-------|--------|
| 1 | `iso_members/{uid}` | User role, organisations, departments | own doc; admin of the org; auditor | admin of the org; platform owner | BUILT (isohub.html v0.1) |
| 2 | `iso_orgs/{orgId}` | Organisation profile, sites, standards in play | members of the org | admin; auditor (scope fields) | BUILT (isohub.html v0.1) |
| 3 | `iso_departments/{id}` (orgId field) | Department list per org | members of the org | admin | BUILT (isohub.html v0.1) |
| 4 | `iso_scope/{id}` (orgId, standard) | Scope statement, exclusions with justification, sites, headcount, shifts | members of the org | admin; auditor | BUILT (isohub.html v0.1) |
| 5 | `iso_audits/{id}` (orgId, stage) | Audit plans, Stage 1, Stage 2, surveillance, programme | members of the org | auditor; admin | BUILT (isohub.html v0.1) |
| 6 | `iso_requests/{id}` (orgId, dept, clause) | Questions and evidence requests to departments | auditor/admin; dept user only where dept matches | auditor/admin create; dept user may update response fields only | BUILT (isohub.html v0.1) |
| 7 | `iso_evidence/{id}` (orgId, requestId, storagePath) | Metadata for uploaded files (photos, documents) | members of the org (dept: own dept) | members of the org (create); admin/auditor (update, delete) | BUILT (isohub.html v0.1) |
| 8 | `iso_findings/{id}` (orgId, type NCR/OFI, grade) | Nonconformities and opportunities | members of the org | auditor create/grade; admin/dept respond | BUILT (isohub.html v0.1) |
| 9 | `iso_actions/{id}` (orgId, findingId) | Corrective actions with cause, owner, due, closure evidence | members of the org (dept: own) | admin; owner updates progress | BUILT (isohub.html v0.1) |
| 10 | `iso_legal_library/{id}` | Shared catalogue of laws and frameworks users choose from | any signed-in ISO user | platform owner only | BUILT (isohub.html v0.1) |
| 11 | `iso_legal_register/{id}` (orgId, libraryId) | Each organisation's selected laws, evaluation, owner, evidence | members of the org | admin; assigned owner updates evaluation | BUILT (isohub.html v0.1) |
| 12 | `iso_horizon/latest` | Horizon scan results shared to ISO users | any signed-in ISO user | no client writes: written by the GitHub sync job through the Admin SDK, which bypasses rules | BUILT (isohub.html v0.1) |
| 13 | `iso_activity/{id}` (orgId) | Audit trail of who changed what and when | admin; auditor | create only by members; no update or delete | BUILT (isohub.html v0.1) |
| 14 | `iso_horizon_ack/{orgId}` | Which horizon items each organisation has reviewed (map keyed by normalised item name) | members of the org | staff of the org (set with merge) | BUILT (isohub.html v0.1) |
| 15 | `iso_objectives/{id}` (orgId, standard) | Business objectives with embedded KPIs and readings | members of the org | auditor; admin; owner (create, update) | BUILT (isohub.html v0.2) |
| 16 | `iso_programme/{id}` (orgId) | Three-year audit programme items, plus one cycle doc `{orgId}_cycle` (kind 'cycle', set/merge) | members of the org | staff of the org (create, update, delete) | BUILT (isohub.html v0.2) |
| 17 | `iso_providers/{id}` (orgId, status) | External providers register (suppliers, subcontractors, self-employed, chartered-in or hired equipment) with evaluation, review date and certificates | members of the org | staff of the org (create, update) | BUILT (isohub.html v0.3) |
| 18 | `iso_horizon_reviews/{id}` (orgId) | Append-only log of horizon reviews and what was updated in GSSP | members of the org | staff create only; no update or delete | BUILT (isohub.html) |
| 19 | `iso_documents/{id}` (orgId) | GSSP controlled-document register, linked to the laws each cites | members of the org | staff create, update, delete | BUILT (isohub.html) |

## Existing paths the module may read (confirm they already permit this)
- `horizon/{doc}` in the existing SafeMarine state collection (weekly scan output). If the ISO module reads it directly, the existing rule must allow ISO users to read it. Preferred: the scan also writes to `iso_horizon` so no existing rule is touched.

## Storage rules (Firebase Storage, bucket `safepark-pro.firebasestorage.app`)
| # | Path | Purpose | Read | Write | Limits | Status |
|---|------|---------|------|-------|--------|--------|
| S1 | `iso/{orgId}/evidence/{requestId}/{file}` | Evidence uploads: photos, PDFs, Office files | members of the org; auditor | members of the org | size cap per file (proposed 25 MB); allowed types image/*, application/pdf, Office, text/csv | BUILT (isohub.html v0.1) |
| S2 | `iso/{orgId}/reports/{file}` | Generated audit plans and reports | members of the org | auditor; admin | PDF only | PLANNED |

## Console and setup dependencies (not rules, but needed for the module to work)
- Firebase Authentication: the module signs in with email and password, so the Email/Password provider must be enabled in the console and each user needs an account. The rules depend on `request.auth.uid`; the existing park modules use a browser-stored context instead, so ISO is the first module that needs real sign-in.
- First administrator (bootstrap): create `iso_members/{uid}` by hand in the console for the first user, e.g. { orgIds:["gss"], role:"auditor", name:"..." }, and `iso_orgs/gss` = { name:"..." }. After that, further users are added the same way until a user-admin screen is built.
- Storage: `firebase-storage.js` is loaded by isohub.html; the bucket already exists in `firebase-config.js`.
- Indexes: all v0.1 queries filter on `orgId` only, so no composite indexes are needed yet. Log any added later.
- Evidence file links are stored as download URLs; Storage rules (S1) still control who can fetch the file.

## Built so far (v0.1)
- Sign-in, organisation switch, role-aware views (auditor/admin see all; department users see their own department's requests and actions).
- Requests: create, answer, evidence upload (Storage S1), accept, return, raise finding.
- Findings: Major NC, Minor NC, OFI with clause, evidence and requirement; close only when all actions are closed.
- Actions: correction, root cause, corrective action, owner, due date, closure note and evidence, verify and close.
- Setup: departments. Activity log written to `iso_activity` on each step.

- Legal: shared library browser (filters by jurisdiction, category, standard, search), add a law to the register, add your own, evaluate with owner, dates and evidence uploads, remove. If `iso_legal_library` is empty the screen falls back to `iso/legal-library-seed.json`; the owner has a button to publish it to the shared collection (one batch write of 108 documents, document ids `lib-LR-xx`).
- Evidence uploads are generic: `iso_evidence.parentType` is `request`, `action` or `legal`; storage path stays `iso/{orgId}/evidence/{parentId}/{file}`.
- `iso_legal_register` documents: written and deleted by staff of the org; deletion is used by Remove from register, so the rule must allow delete for staff.

- Certification: scope per standard (document id `{orgId}_{ISO9001|ISO14001|ISO45001}` in `iso_scope`, written with set/merge so the rule must allow create and update by staff), audits and stages in `iso_audits` (Stage 1 readiness checklist, Stage 2 outcome and certification decision, surveillance, recertification, internal), plan and report files via Storage with `parentType` `audit`.
- Stage 1 screen shows a live position from existing collections (legal register evaluated, open majors and minors, overdue actions); no new reads.

- Horizon: `Horizon` tab reads `iso_horizon/latest` and the org's `iso_horizon_ack/{orgId}`; the Legal register flags any entry whose title matches an unreviewed 'Action required' or 'Update available' item. Items are matched to the register by name, so a library entry and a scan item must share enough of a title to match.
- Feed: `scripts/iso-horizon-sync.mjs` copies `gss_state/horizon` into `iso_horizon/latest` after the existing weekly scan (workflow `.github/workflows/iso-horizon-sync.yml`, additive; the existing scan and workflow are unchanged). It needs the existing `FIREBASE_SERVICE_ACCOUNT` secret. GitHub only runs workflow files on the default branch, so the workflow starts working after this branch is merged; run it once by hand from the Actions tab.
- Known limit: the scan's watchlist is the GSS marine and standards list. Per-organisation scanning (watching each org's own register) is not built.

## Not built yet
Separate audit plan and report generators, other standards' layers, email reminders, member admin screen.

## Change history
- 30 Nov 2026: log created; collections 1 to 13 and storage paths S1 to S2 planned.
- 30 Nov 2026: isohub.html v0.1 built; collections 1, 2, 3, 6, 7, 8, 9, 13 and storage S1 now in use. `iso_legal_library` will be seeded from `iso/legal-library-seed.json` (108 entries) when the library screen is built.
- 30 Nov 2026: legal register and library screens added; `iso_legal_register` (create, update, delete) and `iso_legal_library` (read all, batch write by owner) now in use; role `owner` added.
- 30 Nov 2026: Certification tab added; `iso_scope` (set/merge) and `iso_audits` (create, update) now in use; evidence `parentType` `audit` added.
- 30 Nov 2026: Horizon tab added; `iso_horizon/latest` read by ISO users, `iso_horizon_ack/{orgId}` (set/merge by staff) added as row 14; sync script and workflow added.
- 30 Nov 2026: Objectives and KPIs (`iso_objectives`) and the three-year audit programme (`iso_programme`) added as rows 15 and 16; `iso_audits` documents now also carry `dept` and `programmeId`; the programme can raise an internal audit (create in `iso_audits`, update in `iso_programme`).
- 30 Nov 2026: Providers tab added: `iso_providers` (row 17); evidence `parentType` `provider` added (same Storage path S1).
- 30 Nov 2026: clause lists added (no new collections): `iso_audits` and `iso_programme` documents carry `clauses` (array of 'ISO 9001|8.4.2'); `iso_findings` documents carry optional `auditId`. Audit plan and report are generated in the browser (print or save as PDF); nothing new is written or stored for them.

- 30 Nov 2026: "Load GSSP register" (owner only) batch-creates `iso_legal_register` docs (up to 400 per batch) from `iso/gssp-register-preload.json`; it only creates, never overwrites. Uses the same create rule as row 11.
- 30 Nov 2026: `iso_horizon_reviews/{id}` added (18): append-only log of each horizon review (orgId, name, status, finding, scanned, reviewedOn, outcome, updated, note, by, byName, at). Read: members of the org. Create: staff of the org. No update or delete (the log is a record). Queried by `orgId`. `iso_horizon_ack/{orgId}` is still written on each review (latest-state flag only).
- 30 Nov 2026: `iso_documents/{id}` added (19): GSSP controlled-document register (orgId, ref, title, type, version, status Draft/In force/Withdrawn, owner, issued, laws[] = `iso_legal_register` doc ids). Read: members of the org. Create, update, delete: staff of the org. Evidence `parentType` 'document' for files (Storage path unchanged, S1/S2 cover it).
- 30 Nov 2026: "Load GSSP policies" (owner only) batch-creates `iso_documents` docs from `iso/gssp-documents-preload.json` (metadata and law links only; no policy text is in the repo). Create only, same rule as row 19.
- 30 Nov 2026: `iso_auditsets/{id}` added (20): audit question sets sent to a department or vessel (orgId, ref, auditId, dept, vessel, mode, due, status Sent/Answered/Assessed, items[] with answer, note, result, final). Read: members of the org for staff, members whose departments contain `dept` otherwise. Create: staff. Update: staff, or a member whose departments contain `dept` while status is not Assessed. No delete. Evidence uploads use `parentType` `auditset` (parentId `{setId}~{qid}`) on the existing evidence collection and Storage path S1. Raised findings use the existing `iso_findings` create rule (batch with the set update).
- 30 Nov 2026: "Load GSSP policies" now also adds missing law links to documents already loaded (update of `laws` only, arrayUnion; uses the staff update rule on row 19). "Load GSSP register" now also carries LR-131 to LR-146 as Not assessed (create only).
- 30 Nov 2026: `iso_meetings/{id}` added (21): meeting records (orgId, type, date, status Planned/Held, myRole, standards[], chair, attendees, topMgmt, inputs[], decisions, actionsText). Read: members of the org (including `director`). Create, update: staff. No delete. Evidence `parentType` `meeting` (Storage path S1).
- 30 Nov 2026: `iso_approvals/{id}` added (22): top management agreement on `objectives` or `scope` (orgId, subject, hash, snapshot, status Pending/Approved/Changes requested, by, byName, createdAt, decidedBy, decidedName, decidedOn, comment). Read: members of the org. Create: staff, with status 'Pending' only. Update: role `director` or `owner` only, and only status, comment, decidedBy, decidedName, decidedOn. No delete (append-only record). New role value `director` in `iso_members` (top management; no write rights anywhere else).
- 30 Nov 2026: `iso_context/{id}` added (23): issues and interested parties (clauses 4.1 and 4.2): orgId, kind Issue/Interested party, title, category, link, needs, obligation, standards[], status Active/Closed, reviewedOn. Read: members of the org. Create, update: staff. No delete. `iso_approvals` subject may also be `context` (same rules as row 22).
- 30 Nov 2026: CB view tab added (read-only, no new collections; reads rows 2, 3, 6, 7, 8, 9, 11, 13, 18, 20 to 23 already granted to members of the org, including role `director`).
- 30 Nov 2026: Document scan added (no new collection): the scan reads a chosen file in the browser, never stores its text, and writes lastScanOn, lastScanBy and lastScanNote to the `iso_documents` doc (staff update, row 19). The page loads JSZip and pdf.js from cdnjs on demand; check any content security policy allows cdnjs.cloudflare.com.
- 30 Nov 2026 (REPLACES the access wording in row 20): respondents have NO login. `isohub-respond.html?s={setId}` is opened from an emailed link; the 20-character random document id is the access key. Rules for `iso_auditsets/{id}`: `get` allowed without sign-in (never `list`); `update` allowed without sign-in only while `resource.data.status == 'Sent'`, only to the keys `items`, `status`, `answeredAt`, `answeredByName`, and with `request.resource.data.status in ['Sent','Answered']`. Staff keep list, create and full update. Do NOT enable anonymous sign-in: this Firebase project is shared with other SafeSystems modules and any rule that only checks `request.auth != null` would then open to the public.
- 30 Nov 2026: Storage S3: respondents upload evidence to `iso/{orgId}/evidence/{setId}~{qid}/{file}` with no sign-in. Allow create only if `firestore.get(/databases/(default)/documents/iso_auditsets/{setId}).data.status == 'Sent'` and the document's orgId matches the path, size under 25 MB, and contentType is image, pdf, Office, csv or text. Read: download URLs carry a token, so no read rule is needed for the links. Respondent file records live in the set's `items[].files` (no write to `iso_evidence`). New fields on the set: orgName, sentTo, sentOn, respondent (written by staff).
- 30 Nov 2026: `iso_vessels/{id}` added (24): vessel register (orgId, name, dept, type, regime, due, status Active/Laid up/Sold or removed, notes). Read: members of the org. Create, update: staff. No delete. `iso_requests`, `iso_findings` and `iso_auditsets` documents now also carry an optional `vessel` (name text); no rule change needed.
- 30 Nov 2026: `iso_surveys/{id}` added (25): client questionnaires emailed by link (`isohub-respond.html?c=ID`), no login. Fields: orgId, orgName, ref, title, clientName, project, vessel, due, status (Sent/Answered/Reviewed), items[] (qid, text, type rating/choice/text, answer), sentTo, contactName, sentOn, respondentName, respondentRole, answeredAt, createdBy, createdAt, reviewedBy, reviewedAt. Rules: unauthenticated `get` (never `list`); unauthenticated `update` only while the existing status is 'Sent', only to keys `items`, `status`, `answeredAt`, `respondentName`, `respondentRole`, and status may only become 'Sent' or 'Answered'. Members of the org: read. Staff: create, full update. No delete.
- 30 Nov 2026: `iso_requests/{id}` now also answered by emailed link (`isohub-respond.html?r=ID`), no login. New fields: orgName, sentTo, respondent, sentOn, files[] (name, url, path, size, at), answeredByName. Rules: unauthenticated `get` (never `list`); unauthenticated `update` only while the existing status is 'Open' or 'Returned', only to keys `response`, `files`, `status`, `answeredAt`, `answeredByName`, and status may only become 'Answered' (or stay as it was). Staff rules unchanged. Storage S4: respondent uploads to `iso/{orgId}/evidence/req_{requestId}/...`, allowed unauthenticated for write (max 25 MB, and only where `firestore.get` of `iso_requests/{requestId}` has the same orgId and status 'Open' or 'Returned'); read for members of the org. Note: the respondent page also reads `iso_requests` by id only, so the document ID is the access key.
- 30 Nov 2026: `iso_hours/{orgId}_{YYYY-MM}_{dept-slug}` added (26): monthly hours worked and incidents per department (orgId, month, dept, hours, injuries, nearMisses, diveIncidents, updatedBy, updatedAt). Read: members of the org. Create, update: staff. No delete. Feeds the AFR, dive incident and near miss KPIs automatically (AFR = injuries x 100,000 / hours, rolling 12 months).
- 30 Nov 2026: `iso_documents` gains optional `clauses[]` (strings like "ISO 9001|5.2"), written by staff from the document dialog. No rule change: same fields-open staff update as row 19.
- 30 Nov 2026: rules files written: `iso/rules/firestore-iso.rules` (rows 1 to 26) and `iso/rules/storage-iso.rules` (S1, S3, S4), to be pasted into the existing rules, with steps in `iso/DEPLOY.md`. Untested (emulator unavailable). Respondents can now also upload video (Storage allows `video/*` up to 200 MB; photos and documents stay at 25 MB). Dept-role isolation by login is NOT in the rules (all members of an org can read the org's records; the app filters), because respondents use emailed links, not logins.
- 1 Dec 2026: current live rules reviewed (allowlist of collection names, `allow read, write: if true`, no catch-all, no functions). ISO block added as a pure insertion before `match /globalSettings` (diff: 0 lines removed, 190 added). Helpers now read the caller's `iso_members` record once per request.
- 1 Dec 2026: live Storage rules reviewed (one block per path, `request.auth != null`, no catch-all). ISO block added as a pure insertion before the GENERAL UPLOADS section. Anonymous sign-in is evidently in use by other modules (SafeAwards, contractor register): ISO rules require an `iso_members` record, so anonymous users are denied. This corrects the earlier 'do not enable anonymous' note: do not DISABLE it either.

## 1 Dec 2026: Storage fix after first phone test
- Symptom: respondent upload reached 100% then showed "Upload failed". Cause: `getDownloadURL()` needs read access and the respondent block only allowed `create`.
- Fix: two `allow get` lines added to the respondent block (get only, never list, only while the set or request is open). Nothing else in his Storage rules changed.

## 1 Dec 2026: delete for unanswered question sets
- `iso_auditsets/{id}`: added `allow delete: if isoStaff(resource.data.orgId) && resource.data.status == 'Sent';`. The app only offers Delete when a set has no answers, files or checks. Nothing else in the rules changed.

## 1 Dec 2026: provider onboarding
- New `iso_provider_forms/{id}`: provider details form emailed by link (`isohub-respond.html?p=ID`). Unauthenticated `get`; unauthenticated `update` only while stage is Open or Returned, only keys `submission`, `submittedByName`, `submittedOn`, `stage`, and stage may only become Submitted. Org members list; staff create and update.
- New `iso_provider_finance/{id}`: finance review emailed by link (`?f=ID`), sent only after compliance approval. Unauthenticated `get`; unauthenticated `update` only while status is Sent, only keys `status`, `decidedByName`, `decidedOn`, `comment`, `finance`, and status may only become Approved or Returned. Staff create and update.
- Storage: respondent create and get on `iso/{orgId}/evidence/pf_{formId}/...` only while the form is Open or Returned.
- `iso_providers` documents gain optional fields (stage, formId, financeId, docs, submission etc). No rule change: staff update is fields-open.

## 1 Dec 2026: provider performance reviews
- New `iso_provider_reviews/{id}`: review of a provider by the person using them, emailed by link (`isohub-respond.html?v=ID`). Unauthenticated `get`; unauthenticated `update` only while status is Sent, only keys `scores`, `incidents`, `incidentText`, `again`, `comments`, `files`, `respondentName`, `answeredAt`, `status`, and status may only become Answered. Org members list; staff create and update.
- Storage: respondent create and get on `iso/{orgId}/evidence/pr_{reviewId}/...` only while the review is Sent.
