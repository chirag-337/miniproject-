# MediTalk · student prototype

Open https://miniproject-red-two.vercel.app in a recent browser. No build or sign-in required for samples or CSV. Select a visit and play. On-device speech depends on installed English, Hindi or Kannada voices. Spoken text may run past a scene. The WebM recording is silent and requires MediaRecorder support. Keep the tab visible during export.

Run node test.mjs with Node 22+ for mock tests of import validation, isolation, comparison, drawing calls and the server route. These tests do not run a browser or Gemini.

## Fictional CSV
Choose a visit date, import a CSV and check all fields against the original. Repeat for a second date. Select the later visit. Only matching names (case-insensitive, including Hb, HGB, hemoglobin, WBC and PLT aliases) and exact units from earlier imported visits are compared. Use one fictional person per session. Reload between people.

    test,value,unit,low,high
    Haemoglobin,11.2,g/dL,12,16
    Platelets,245,10^9/L,150,450

Numeric endpoints are inclusive. For a single printed limit, put its operator (<, <=, ≤, >, >= or ≥) in the low column and the number in the high column. A result on a strict boundary is flagged separately. The measured value itself must be numeric. The lookup covers 52 entries across blood counts, metabolic tests, lipids, thyroid, iron stores, vitamins and inflammation, plus aliases. English, Kannada and Hindi text is selected from a small dictionary. The source label, number and unit remain unchanged. Unknown tests receive a numeric comparison only. Expand a result for the source link and a local read-aloud option when supported. Voices depend on the installed language packs. Definitions are based on individual MedlinePlus test pages, including [MedlinePlus CBC](https://medlineplus.gov/lab-tests/complete-blood-count-cbc/) and [comprehensive metabolic panel](https://medlineplus.gov/lab-tests/comprehensive-metabolic-panel-cmp/). The translations have not been clinically validated. Compare only compatible results. [Different labs can use different methods](https://medlineplus.gov/lab-tests/how-to-understand-your-lab-results/).

## Local PDF reader
Run npm install and npm run build with Node 22.13+ or 24. Serve public over HTTP. For example, use python -m http.server 8080 --directory public. Vercel also serves api/config and api/read. Never serve the whole development directory.

PDF.js runs locally in the browser. It groups text at nearby vertical positions, sorts each row by horizontal coordinates and recognises specific header and column patterns. Unsupported lines can be missed. PDF pages with no extracted lines are rendered at 2200 and 2600 pixels along their longest edge and processed sequentially by one English OCR worker per file. A scan with a selectable header may skip this fallback. Narrative documents, ambiguous columns, qualitative values and mixed documents remain unreliable. Check every page against the original. The browser sends a document to the cloud only after the cloud option and confirmation. The demo PDFs are generated examples, not a medical benchmark.

## Report review and visit notes

The overview groups checked values using the interval printed on each row. Both endpoints count as within range. It never infers the cause or urgency of a result. Questions are generated from fixed wording and the confirmed values. The first suggestion follows report order, not clinical priority. English, Kannada and Hindi summaries use a fixed glossary. The app interface remains partly English.

Use Add to visit, then Record answer in the visit notebook. Keep answer updates the current tab. Save the visit or download an offline backup before leaving. Answers appear in personal summaries and backups. They are excluded from the selective caregiver handout.

## Reminders and handout
Create a local-time daily event manually from a confirmed fictional schedule. Check the calendar import before relying on an alert. Reminders cannot be generated from recognised prescriptions. The caregiver handout is a selective, unencrypted export, with no shared account access or revocation. Personal notes are omitted. Review before sharing. The shared report and visit backups are for fictional data only.

## Local printed-image reader

Choose a report date, select a fictional JPG or PNG under 3 MB, then use Read on device. The browser loads the OCR worker, WebAssembly and English language data from the same deployment. It adjusts size and contrast and recognises printed English text using Tesseract.js. For supported lab drafts, a second OCR pass uses a different scale. When an exact test name cannot be matched uniquely or field readings differ, affected fields are left blank. Both reads can still make the same mistake. A table with recognised lab headers and two numeric bounds can become a draft. Unrecognised layouts show a transcript for manual checking. No image is sent to the cloud by this workflow. Handwritten prescriptions are outside the project scope. Keep the image upright and check the original even when the table appears complete.

## Optional cloud reader
Import this repository into Vercel with the Other preset, root directory and the included vercel.json. Set server-only environment variables before deploying.

- GEMINI_API_KEY — a fresh key stored only in Vercel
- GEMINI_MODEL — an available Gemini model ID supporting PDFs, images and JSON output, without models/ prefix
- SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY — used for authentication and storage. Apply both SQL migrations below.

Redeploy after changing variables. Use only synthetic single-document PDFs, PNGs or JPEGs under 3 MB. The entire file goes to Google. Results can contain invented values and omissions. Check all fields. Prescription drafts are discarded when closed and cannot create reminders. Flag unclear fields and attach verification questions to a selected lab visit. Only item numbers, dates, field labels and question text are copied. A failed cloud request offers local processing of the same printed document. The initial cloud upload cannot be undone. The API verifies the Supabase access token and email confirmation. An atomic database function reserves up to 12 attempts per account each India calendar day, including provider failures. No shared demo code is accepted. This is a per-account allowance, not a global spend limit. Cloud setup is optional. No clinical validation or production safeguards. Never commit credentials or patient documents.

Cloud AI requires a confirmed account. Set the Supabase Auth site URL and allowed redirect URL to the actual HTTPS deployment origin. After confirming, sign in with the original password. Tokens stay in tab memory. If a session expires, sign in again with the same account. Run qa/quota.sql as a single transaction in a dedicated test database to verify the consumption cap.

## Visit storage

Guest mode requires no credentials. Open Guest → Offline backup. Download the selected visit or the full imported history (up to 200 visits and 10 MB). Restore in a fresh session. Any invalid visit or overlapping date blocks the entire import. The selected visit and full history exclude sample reports, raw documents, prescription drafts and credentials. JSON is unencrypted. Use fictional data only. For a quick test import two CSVs on separate dates, replacing Haemoglobin with Hb in one file while preserving the unit.

For a dedicated empty Supabase project, run supabase/visits.sql then supabase/reader_quota.sql once. Set SUPABASE_URL (https://PROJECTREF.supabase.co without a trailing slash) and SUPABASE_PUBLISHABLE_KEY on the host. Never use a secret or service role key. Configure email/password authentication and the site URL for confirmation. Redeploy. Register, confirm by email if requested, then sign in. Save each visit explicitly. Cloud saves include lab values, notes, manual reminders and follow-ups. Session tokens are memory-only. Sign in again after expiry or reload. Back up unsaved edits first. One fictional patient per account, one visit per date. Clear session reloads the page without deleting remote rows.

Before demonstrating, test with two separate accounts. Save a fictional lab visit in A. Confirm B cannot see or change it, even for the same date. Reopen A, change a note, save, reload and verify it persists. Use two tabs to confirm a stale update reports a conflict. These are live acceptance checks, separate from the mocked tests. Do not use real health data.

## Using the interface
- Reports opens the selected visit. Filter values outside the lab interval and expand a test to compare the previous visit. The dot shows position relative to the printed interval and stops at the edge of the scale for extreme values. Read the exact number next to the test name.
- Upload document opens a separate workflow. Select the report date first. Choose PDF / photo for a supported local table, Cloud AI for a synthetic cloud demo, or CSV file to download a template and import locally. Review the draft against the original before accepting it.
- History holds lab visits, prescription plans and examples. Unverified prescriptions remain review-only. Visit plan keeps notes and follow-ups for the selected report. Guest or Account opens sign-in and offline backup.
- The walkthrough opens separately from the results. The browser checks below do not test recording or voice output.

After building public, for a headless Linux UI test, install playwright-core@1.55.0 and @sparticuz/chromium@140.0.0 as temporary test dependencies and run node browser-test.mjs. The test serves the real HTML through a browser route and simulates remote responses. No account, API credentials or patient data are required. This is separate from live service verification.


## More import options

Use Upload document → Paste text to enter a table with headings. Try sample text demonstrates a different column order and a strict upper limit. The local reader supports result then unit then range, and result then range then unit. The optional cloud lab reader remains limited to two-sided intervals. Review all values against the original.

Open Visit plan → Before the visit for questions. After the visit includes answers, follow-ups, manual reminders and a selective handout. Save or export before closing. See [the evaluation](qa/RESULTS.md) for the synthetic OCR experiment.

## Optional offline demo

Open Guest → Use MediTalk without internet → Enable offline mode while connected. Wait for confirmation. Use the same browser at the root URL. The optional service worker saves a versioned list of static app files, including the English OCR engine and PDF tools. It excludes cloud requests, report uploads, account data, visitor notes and query-string requests. Browser storage may be cleared. Offline installation is separate from a visit backup. Verify with Wi-Fi off before presenting. The account panel has a removal button.

Run `node qa/offline.mjs` after building with the browser test tools in qa/RESULTS.md. The test uses a local HTTP server, installs the worker, switches Chromium to offline, reloads the page, checks PDF and photo handling, and removes the files.

Use Correct values on an imported visit to change lab rows. Cancel never applies edits. Undo last correction only works in the current tab until another edit or a merge. Earlier questions and answers are kept verbatim. Use History to search by name or date. Only rows sharing a canonical name and exact unit are compared. A chart requires at least three visits with matching printed limits. Differing limits are shown in a table.

## Project layout

The page in `index.html` loads plain browser scripts in a defined order. `lib/assemble.mjs` combines those scripts and the CSS for deployment. `build.mjs` also copies local dependencies and writes the static offline manifest. There is no separate frontend build framework.

- `app/reports.js` validates rows, preserves printed numbers and handles strict and inclusive limits.
- `reader.mjs` groups PDF text by its position on the page and reads table layouts. `photo.mjs` runs the local OCR worker and compares two readings.
- `app/upload.js` handles file selection, pasted paragraphs and the word guide. `app/review.js` keeps uncertain fields and prescription drafts separate from checked results.
- `app/language.js`, `app/overview.js` and `app/dashboard.js` create the explanations and the history view. `learn.mjs` provides optional comprehension practice using only values already in the row.
- `app/visits.js` holds visit notes, answers, calendar events and caregiver export. `app/storage.js` validates backups and coordinates Supabase requests.
- `api/read.mjs` verifies an account and reserves a quota slot before `lib/extract.mjs` submits the fictional document to Gemini.
- `qa/limits.mjs` checks 1,593 generated rows against independently calculated comparisons, plus malformed rows and shuffled PDF coordinates.

The word guide explains selected English terms in English, Hindi and Kannada without classifying the paragraph. It uses [RadiologyInfo](https://www.radiologyinfo.org/en/info/article-read-radiology-report), [MedlinePlus](https://medlineplus.gov/lab-tests/how-to-understand-your-lab-results/) and [NCI](https://www.cancer.gov/about-cancer/diagnosis-staging/diagnosis/pathology-reports-fact-sheet). No scan images are interpreted. The comprehension check is optional and its responses are not saved.

## Patient guide and rendering handoff

On a lab visit, open **Explain my report** for the full visit in the selected language. Filtering the dashboard does not remove rows from this guide. Results outside the printed limits appear first, in report order within each group. This order carries no clinical ranking. The latest earlier result with a matching normalized test name and exact unit supplies the numeric comparison. The guide flags a more recent incompatible unit and a changed interval. Use one fictional person per history.

**Check source** inside an expanded result shows the checked fields and, when available, changes from the original draft. A local read retains a normalized excerpt of up to 400 characters and its page and extracted line index in this tab. OCR may be wrong. The line index counts extracted lines, which can differ from printed line numbers. The excerpt and draft live in a WeakMap keyed by row identity. Corrections copy this association and undo restores the original rows. Reloading or restoring a backup loses that association. The personal visit summary can include page pointers. No excerpts are included in downloads.

**Video script** exports version 1 JSON and UTF-8 SRT. The JSON contains fictional checked lab values, including relevant earlier readings. Keep it private. Each scene has a visual type, integer start and duration in seconds, narration and IDs referencing facts in the same file. Each fact has a five-string row in test, value, unit, lower bound or operator, upper bound or limit order. Render labels as plain text. Use the exact operator when present. A missing glossary entry has an empty reference. Review estimated timing against the final recording. The team supplies the renderer. A fresh plan is compared with the displayed plan before download to catch stale or modified data. This consistency check cannot detect a wrong accepted value or establish clinical accuracy.

Open **After the visit → Medicine reminders** and expand a confirmed daily reminder to check individual dates. The counter tracks manually checked days, with no inference about medication use. Completion indices start at zero. They persist in visit backups and are excluded from calendar events and caregiver handouts. Older backups default to no checked days.

## Account sharing for fictional visits

Apply supabase/shares.sql once for a fresh project. The recipient signs in and copies their account ID from Account. The sender opens an imported visit, chooses After the visit → Caregiver handout, selects categories and previews the text. The sender checks the recipient ID separately and confirms the share. Neither signing in nor previewing sends a handout.

Both accounts can open Account → Refresh handouts. Each copy is independent of the original visit and contains only the displayed text. The recipient loses database read access seven days after creation. Expired copies remain available to the sender until deletion. The sender can use Revoke and delete. This cannot withdraw copies already displayed, copied or saved. Account IDs are identifiers, never passwords. Do not share login credentials. This prototype uses fictional records only.

For testing, browser-test.mjs simulates two account IDs and verifies the selection, share and revoke actions. The database checks in qa/shares.sql use a rollback transaction and need a disposable test database with the same schema and privileged test access.

## Printed hospital prescriptions

Only printed hospital prescriptions are in scope. The local reader supports English headings with four, five or six columns. With separate PDF cells, vertical bars or tabs, the columns may appear in any order. Required fields are Medicine, Strength, Duration and either Directions or separate Dose and Frequency fields with optional Timing. For a merged heading without separators, the reader only recognizes the original order of Medicine, Strength, Directions (or Dose, Frequency and optional Timing), Duration. PDF text can use separate cells. Pasted tables can use tabs or vertical bars. For images, OCR must preserve the column separators and headings. Scans with missing column boundaries may only return text. Two OCR reads are compared and conflicting prescription fields are marked unclear. Expand Check extracted text to compare the source line for each item. Skipped rows show their page and extracted line number. Compare against the original document because OCR and row detection can both make mistakes.

For a complete, unflagged table from a local text PDF or pasted text, open Set a daily calendar reminder. Enter the date, time and duration yourself after confirming the fictional instructions. The exported calendar event has a generic label. This does not create a visit or retain the prescription. Partial, OCR, cloud and flagged drafts do not enable this shortcut.


Choose Upload document → PDF / photo, set the document date, then choose Questions about a prescription → Prepare prescription questions. A fictional file is optional. The direct path skips OCR and Cloud AI. For a selected photo, adjust zoom and contrast. For a PDF, open the original for comparison. The word guide also offers a path to prepare questions if the reader cannot find a table.

Use one numbered item per prescription line. A question about the medicine name and purpose is always included. Select any additional points you need clarified, then choose English, Hindi or Kannada. Download a question sheet without an account or attach the questions to an existing imported visit. The sheet contains the date, numbers, questions and a review warning. No medication schedule is inferred. Use only printed hospital prescriptions.

## Several documents and a daily view

Open Upload document → PDF / photo → Upload several documents. Queue up to six fictional PDFs or photos of up to 3 MB each for the same person. The queue uses matching name, size and last-modified time to skip likely duplicates. This heuristic does not compare file contents. Each file requires a date and a separate review. The document date in the queue controls the selected file. Accepted lab files leave the queue. Dismissed or failed reads remain available until removed or reloaded. Prescription drafts and paragraph guides remain review-only. Pending files are never put in visit backups.

History → Daily plan combines manually entered reminders and follow-ups from imported visits for a selected local calendar day. Next open date searches strictly after the displayed day, skipping already checked items. Open the source visit to change an item and save that visit. This view has no background notification service. Calendar alerts still require a calendar import.

## Related measurements

The report guide, questions, text export and storyboard use the same four rules in app/explain.js. A rule needs at least two distinct canonical names in one visit. Aliases for one measurement cannot trigger the rule alone. The glucose rule requires HbA1c plus a glucose measurement. The rules add educational context without calculating ratios, inferring causes or changing individual flags. Each related scene refers to the checked fact IDs. Unit matching for historical comparisons remains exact.

Reference pages on MedlinePlus

- [Complete blood count](https://medlineplus.gov/lab-tests/complete-blood-count-cbc/)
- [Electrolyte panel](https://medlineplus.gov/lab-tests/electrolyte-panel/)
- [Cholesterol levels](https://medlineplus.gov/lab-tests/cholesterol-levels/)
- [HbA1c](https://medlineplus.gov/lab-tests/hemoglobin-a1c-hba1c-test/)

## Prescription-only visits

Start a plan for this date keeps the review questions, even when no lab visit exists. This visit carries a prescription-plan marker in the existing visit envelope and stores no extracted medicine fields. Manually entered notes, answers, follow-ups and reminders are separate. Save or download a backup to retain them. History and the daily plan include these visits. Comparisons exclude them. A later checked lab import for the same date can join the plan after confirmation, retaining its questions and reminders.

In After the visit, add a confirmed daily reminder to enable Preview reminder script. The English, Hindi and Kannada scripts contain the exact manual reminder labels, dates and local times. Labels remain in the language entered. Do not put private details into them. The JSON and SRT files exclude the prescription draft, notebook and completion log. They are a handoff for rendering and do not provide dosing instructions.

When importing a second report into an existing lab visit, overlapping normalized test names block merging. The review distinguishes duplicate readings, different values, different limits and incompatible units. Check the date and remove overlapping rows from the incoming draft or correct the saved results. The app does not represent multiple measurements of the same test at different times on one date.

## Playing a finished team video

1. Choose a lab visit and language. Open Video script and give your renderer the JSON storyboard and SRT. Use fictional records only. Preserve each scene's start and duration if you want the built-in captions to align.
2. Return to the same visit and language. Expand Watch a finished video, choose the team's MP4 or WebM file and confirm that you checked it against the script.
3. Use the video controls. Show script captions becomes available when the browser supports timed text and the file has a known duration within one second of the storyboard. The duration check cannot verify the narration, content or scene timing. Use the team's synchronized captions if their edit changes the timing.
4. Switching visits or languages stops playback. Returning restores the local association during the same tab session. A change to the reconstructed script invalidates that association on review. Remove video clears it manually. Reloading clears all associations. Videos are excluded from backups, account sync and caregiver sharing.

This player is separate from the existing silent walkthrough export. The team produces the final rendered video. The browser test uses a single-colour WebM fixture without patient content to exercise timed text.

The glossary has 52 lookup entries, including separate names for white-cell categories, absolute counts and percentages. These are not 52 independent clinical tests. Additional references include [red cell indices](https://medlineplus.gov/lab-tests/red-blood-cell-rbc-indices/), [white cell differential](https://medlineplus.gov/lab-tests/blood-differential/), [RDW](https://medlineplus.gov/lab-tests/rdw-red-cell-distribution-width/), [MPV](https://medlineplus.gov/lab-tests/mpv-blood-test/) and [ESR](https://medlineplus.gov/lab-tests/erythrocyte-sedimentation-rate-esr/).
