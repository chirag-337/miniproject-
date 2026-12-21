# MediTalk · student prototype

Open index.html in a recent desktop browser. No build or sign-in required for samples or CSV. Select a visit and play. On-device speech depends on installed English or Kannada voices. Spoken text may run past a scene. The WebM recording is silent and requires MediaRecorder support. Keep the tab visible during export.

Run node test.mjs with Node 22+ for mock tests of import validation, isolation, comparison, drawing calls and the server route. These tests do not run a browser or Gemini.

## Fictional CSV
Choose a visit date, import a CSV and check all fields against the original. Repeat for a second date. Select the later visit. Only matching names (case-insensitive) and exact units from the previous imported visit are compared. Use one fictional person per session. Reload between people.

    test,value,unit,low,high
    Haemoglobin,11.2,g/dL,12,16
    Platelets,245,10^9/L,150,450

The supplied lower and upper bounds are inclusive. Only the three sample test names have plain-language definitions. No medical interpretation, diagnosis or scheduling. Sample definitions adapted from https://medlineplus.gov/lab-tests/complete-blood-count-cbc/

## Optional cloud reader
Import this repository into Vercel with the Other preset, root directory and no build command. Set server-only environment variables before deploying.

- GEMINI_API_KEY — a fresh key stored only in Vercel
- GEMINI_MODEL — an available Gemini model ID supporting PDFs, images and JSON output, without models/ prefix
- DEMO_CODE — a separate random ASCII secret of at least 32 characters. Only this demo code goes into the app.

Redeploy after changing variables. Use only synthetic single-document PDFs, PNGs or JPEGs under 3 MB. The entire file goes to Google. Results can contain invented values and omissions. Check all fields. Prescription drafts are discarded when closed and cannot create reminders. The access code is a demo gate, not patient authentication. Limit access and provider quota. No Supabase integration, persistence, clinical validation or production safeguards yet. Never commit credentials or patient documents.
