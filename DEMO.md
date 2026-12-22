# MediTalk panel demonstration

Use only the fictional data below. No real patient records, credentials or personal details.

1. Open Reports. Filter outside-range entries. Expand haemoglobin to compare 11.2 with 12.1. State the numerical change and avoid assigning a cause. Switch between English, Kannada and Hindi.
2. Choose Upload report → PDF / photo → Try lab PDF. Open the original and compare four rows. Point out that the local parser needed no AI request. Use checked values. In a second CSV on a different date use Hb in g/dL to demonstrate matching. A unit mismatch blocks the comparison.
2a. On the accepted lab report, switch languages and check the grouped counts. Click Add to visit on a suggested question. In Visit plan, choose Record answer, type a fictional reply and click Keep answer. Verify that the personal summary includes the reply and the caregiver export omits it.
2b. Upload report → Paste text → Try sample text. The fictional value of 200 equals the printed cutoff of < 200. Explain why the exact boundary is excluded. Accept the new date and check the earlier sodium result.
3. Open Visit plan. Add one question. Switch to After the visit to enter a follow-up. Create a fictional daily reminder and inspect the calendar file. Try the caregiver handout with only reminders selected. Verify personal notes do not appear.
4. Upload report → PDF / photo → Try prescription PDF. The missing strength and timing must remain unclear. Download verification questions. Flag an additional field. Choose the checked lab visit and attach the questions. Verify that the notebook lists item numbers and questions while the reminder list stays unchanged.
5. For the optional cloud path, download the fictional PDFs under Cloud AI, upload one, sign in with a verified account and confirm synthetic data. Check every field. If the provider is down, disclose that and demonstrate the independent PDF path. Never present a local parse as cloud recognition.
6. Use Guest → Offline backup to download the full history. Restore it in a fresh tab. Verify both visits, questions and answers, then repeat the import to show the duplicate-date guard. For an account test, sign in before importing, save a visit, reload, sign in again, and check that it returns. The demo does not establish clinical safety.

For a guest image test, upload an upright fictional lab screenshot in PDF / photo and compare each OCR value with the source. The English OCR runs locally. The Cloud AI tab requires verified sign-in instead. Do not claim handwritten accuracy from a printed sample.

## What each teammate should explain

- Document processing. Compare local coordinate grouping with model-assisted extraction. Show the strict numeric parser, missing-value handling and duplicate controls.
- Language and comparison. Explain canonical names, exact units, inclusive lab limits, prior matching dates, glossary coverage and unvalidated translations.
- Data and permissions. Explain temporary browser state, explicit cloud saves, owner-specific database policies and revision-based conflict detection. Distinguish authentication from authorisation.
- Reliability. Explain synthetic fixtures, browser mocks, the independent database test, service outages, limits of handwritten OCR and the difference between manual reminders and medical advice.

## Reproducible checks

- npm test exercises logic and reads both synthetic PDF fixtures. npm run build copies only the UI and PDF reader assets into public.
- browser-test.mjs uses Chromium at five widths with simulated remote APIs. It checks navigation, local PDF handling, CSV review, the prescription gate, notebook state, translations, reminders and selective download.
- qa/rls.sql uses temporary synthetic IDs with authenticated database roles in one rolled-back transaction. Run as one unit only in a dedicated test database. It does not test email login.
- qa/live.mjs is an optional real provider test with two synthetic PDFs. It needs server-only credentials and consumes quota. The exact-match check reports failure when the model changes a field or the provider is unavailable. It is deliberately outside the normal build.
