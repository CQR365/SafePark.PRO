# ISOhub.PRO: going live (do this on your own laptop)

Firebase project: `safepark-pro`. The project is shared with the other SafeSystems modules, so you ADD the ISO rules to what is already there. You never replace the whole rules file.

Status of the rules files: written from the rules log (rows 1 to 26, Storage S1 to S4), but NOT tested. The Firebase emulator could not be downloaded in the build environment. Test them with the checks at the bottom.

## 1. Merge the code
1. On GitHub, open a pull request from `iso-module` into the default branch of `CQR365/SafePark.PRO` and merge it. GitHub Pages then publishes `isohub.html` and `isohub-respond.html`.
2. Actions tab: run "iso-horizon-sync" once by hand (workflow files only run from the default branch). It needs the existing `FIREBASE_SERVICE_ACCOUNT` secret.

## 2. Firebase console
1. Authentication > Sign-in method: enable Email/Password. Leave Anonymous exactly as it is (other modules, such as the contractor register and SafeAwards, use it). The ISO rules check that the signed-in user has an `iso_members` record, so an anonymous visitor gets nothing from ISOhub.
2. Authentication > Users > Add user: your email and a password. Copy the User UID.
3. Authentication > Settings > Authorised domains: check your live domain (safepark.pro or the github.io one) is listed.
4. Firestore > Rules: your current rules are an allowlist of named collections with no catch-all, so the ISO collections (all start `iso_`) are denied until the ISO block is added. The merged file (`firestore.rules.merged`, sent in chat, not stored in the repo) is your exact current rules with 190 lines ADDED before `match /globalSettings` and nothing removed or changed. Copy your current rules somewhere safe, paste the merged file over them, Publish.
5. Storage > Rules: your current Storage rules have a block per path and no catch-all, so `iso/...` is denied until the ISO block is added. `storage.rules.merged` (sent in chat) is your exact current rules with the ISO block ADDED before the "GENERAL UPLOADS" section and nothing removed or changed. Copy your current rules somewhere safe, paste the merged file over them, Publish. Accept the prompt to let Storage rules read Firestore (the emailed-link uploads depend on it).
6. Firestore > Data, create two documents by hand:
   - Collection `iso_orgs`, document ID `gssp`: field `name` (string) = `GSS (Plant) Ltd`.
   - Collection `iso_members`, document ID = your UID: `orgIds` (array) = `["gssp"]`, `role` (string) = `owner`, `name` (string) = `Stephen Graham`, `departments` (array) = empty.

## 3. First run in the app
1. Open isohub.html and sign in.
2. Setup: add the departments (Head Office, Dive, Vessels), set the audit cycle start to 25/10/2024, press auto-create.
3. Legal > Library: publish the library (owner button). Then My register: Load GSSP register. Then Documents: Load GSSP policies.
4. Setup > Vessels: Load the CrewSmart vessels, then add any others.
5. Certification > Objectives: Load the 3 draft objectives.

## 4. Test the emailed links (the part nothing has proved yet)
1. Audit questions > New question set > Send to the department, enter your own email, open the email on your phone.
2. On the phone, in a private tab: answer a question, Take a photo, Record a video, press Submit. It must say submitted.
3. Back in the app: the set shows Answered with the photo and video attached. Repeat once for an evidence request and a client questionnaire.
4. In a private desktop window, open isohub.html without signing in: you must see only the sign-in box. Open the respondent link: you see only that one set.

If anything says "You do not have permission", the rules are the cause: note which screen and tell me.

## Limits worth knowing
- Photos and documents up to 25 MB, videos up to 200 MB. Anyone with an emailed link can upload to that one item while it is open.
- Department logins are not used yet. Only you (and later Jamie as `director`) sign in. Department isolation is by emailed link, not by login.
- The rules were written for the organisation id `gssp`. If you use a different id in step 2.6, use the same id everywhere.
