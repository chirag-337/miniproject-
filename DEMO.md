# MediTalk | Panel walkthrough

Open [MediTalk](https://miniproject-red-two.vercel.app/) in a fresh tab. Use fictional records only.

**Opening statement**

A patient may see a result, a unit and a reference limit on the same line and still be unsure which number is theirs. MediTalk helps them check that line, understand what the test measures, prepare a question and record the answer after a visit. The student demo does not diagnose illness or recommend treatment.

## Five-minute demonstration

| Time | Demonstrate | What to explain |
| --- | --- | --- |
| 0:00–0:40 | Choose **Upload document → Try lab PDF**. Open the original and check the four rows. Click **Use checked lab values**. | PDF.js collects text and its coordinates. The parser uses header order to separate values, units and limits. No cloud request is needed. |
| 0:40–1:15 | Expand a result, switch to Kannada or Hindi and choose **Check my understanding**. | The words change while the recorded values remain unchanged. The short exercise uses numbers from the selected row. The score measures answers to these questions only. |
| 1:15–2:00 | Choose **Upload document → Paste text → Try sample text → Read pasted text**. Check the date and values. Accept. Select **Outside range**. | In this fictional table, 200 does not meet a printed rule of less than 200. At an inclusive limit of 200 it would qualify. No cutoffs are inferred. |
| 2:00–2:35 | Open **History**. Locate sodium. Go back to **Reports**. Choose **Correct values**, then cancel. | The name and exact unit must match. Different printed limits trigger a warning. At least three matching visits with the same printed limits enable a plot. |
| 2:35–3:15 | Expand **Ask your doctor** and choose **Add to visit**, then **Open visit plan**. Record a fictional answer and select **Keep answer**. Open **After the visit** to enter a follow-up and a confirmed reminder. | The notebook keeps answers separate from source readings. Calendar alerts depend on the device importing the file. |
| 3:15–4:00 | Choose **Upload document → PDF / photo → Try prescription PDF**. Flag another field. Attach questions to the September visit. | The prescription draft cannot turn into an automatic schedule. Only the date, item numbers, field names and questions go into the notebook. Show that the reminder count did not increase. |
| 4:00–4:35 | Choose **Upload document → PDF / photo → Try lab photo**. Inspect the image and compare every cell. Discard it. | This image is generated locally. OCR runs twice at different sizes. Missing or disputed cells must be checked. Both passes can still agree on a wrong reading. |
| 4:35–5:00 | Choose **Guest → Offline backup → Download full history**. Restore in a clean tab. | The exported JSON contains the checked visits, notes and plans. It is unencrypted. Restore validates all visits first and rejects repeated dates. |

## Prepare before the presentation

- In the browser you will use, open **Guest → Use MediTalk without internet → Enable offline mode**. Wait for confirmation and try a reload with Wi-Fi disabled. This stores app assets only. Back up visits separately.
- Confirm the installed local voices support your intended language. If no local voice is available, use the text explanation.
- To demonstrate paragraphs, choose **Upload document → Paste text → Try a paragraph**. Read the complete source sentence alongside its term definitions. The guide does not interpret scans or classify a diagnosis.
- For a live image upload, **Sample files and supported columns** contains a downloadable fictional photo. Check 141 mmol/L, 9.4 mg/dL and 31 ng/mL against that image. Never substitute expected values without showing the source and marking the correction.
- A separate optional Cloud AI demo requires a confirmed account and provider quota. Only submit synthetic documents. If it fails, say so and use the local fallback. Do not describe the local reader as Gemini.
- Keep the team’s separate video work clearly labeled. The included canvas walkthrough and silent recording are separate from any externally generated animation.

## Four technical explanations

| Presenter | Code to open | Question to answer |
| --- | --- | --- |
| Document processing | [reader.mjs](reader.mjs) and [photo.mjs](photo.mjs) | How do we recover multiline rows, detect reversed columns and isolate OCR uncertainties? |
| Report explanation | [app/reports.js](app/reports.js), [app/language.js](app/language.js) and [learn.mjs](learn.mjs) | What is the difference between a test definition, a reference comparison and a clinical interpretation? |
| Patient workflow | [app/review.js](app/review.js), [app/visits.js](app/visits.js) and [app/dashboard.js](app/dashboard.js) | Why are a draft, an accepted result, a recorded answer and a calendar event separate records? |
| Storage and evaluation | [app/storage.js](app/storage.js), [api/read.mjs](api/read.mjs) and [QA results](qa/RESULTS.md) | How do we validate restores, protect cloud reads and measure extraction mistakes? |

## Defensible claims

- The fixed comparison suite checks 1,593 generated rows. It tests arithmetic and parser behavior, not the quality of the medical content.
- The second OCR benchmark matched 52 of 72 rows exactly and left 20 for review. The same small fixture set was used to refine the checks. Do not report this as general medical accuracy.
- The glossary covers 52 entries with aliases. Clinical validation, translation review and patient comprehension require separate studies.
- The automated browser test uses mock authentication and a simulated provider outage. A real email, save, reload and signed-in cloud extraction test is still required.
- Run the commands in [README](README.md) and [QA results](qa/RESULTS.md) before claiming a test passed on a new version.

## Optional panel demonstration

1. Import a fictional table and expand a result. Choose **Check source** to show the extracted line. Use **Correct values** to simulate fixing a reading. Reopen **Check source**, then undo the simulation.
2. Switch to Kannada and open **Explain my report**. Point out the value, printed limits and previous reading when present. Show a test outside the glossary to demonstrate what is withheld.
3. Open **Video script**. Match one scene ID to its facts in the JSON. Open the subtitle file to show estimated timing. The app plans the narration locally using the checked data and fixed language templates. Rendering is separate.
4. Mark one fictional reminder date, download full history and restore in a fresh tab. Compare the retained checkmark with the absent source excerpt. Explain the privacy tradeoff.

## Cross-document demo

1. Download the lab PDF under Cloud AI → Download fictional PDFs for the demo and the photo under PDF / photo → Sample files and supported columns. Queue both under Upload several documents. Enter each document date, review one and resume the pending file. Check each value against the original before acceptance.
2. For a deterministic demonstration of related results, paste this fictional table on a separate date.

```text
Test Result Unit Reference range
Sodium 141 mmol/L 135-145
Potassium 4 mmol/L 3-5
```

3. Open Explain my report. Follow the electrolyte link. Open Video script and locate the related scene. Export the JSON and match the two IDs to their checked values.
4. Add a follow-up on one imported visit and a confirmed fictional reminder on another for the same date. Open History → Daily plan. Show both entries and return to each source visit. Mark one day checked, then use Next open date.
5. For a failure demonstration, select an unreadable fictional photo and choose Questions about a prescription → Prepare prescription questions. Explain that this route cannot determine a medicine name or dose. Show the questions-only download.

## Printed hospital prescription demo

Choose **Upload document → Paste text**, enter a date and paste this synthetic table.

```text
Medicine | Strength | Dose | Frequency | Timing | Duration
Example Alpha | sample strength | sample dose | sample frequency | sample timing | sample duration
```

Check the six fields. Flag the strength and show that the calendar option disappears. Unflag it to show the empty manual calendar form. The form requires explicit confirmation and does not infer a schedule. Show a poorly scanned printed document separately and explain the limits of OCR. Handwritten prescriptions are outside the project scope.

## Reordered columns and missing data

Paste this fictional table with the document date set.

```text
Duration | Instructions | Strength | Drug name
Example duration | Example instructions | Example strength | Demo Beta
Incomplete | row
```

The first item should display Demo Beta under Medicine. Expand Check extracted text to show the original order. The warning identifies extracted line 3. The calendar shortcut is hidden because the draft is incomplete. Discard the draft after the demonstration.

## Prescription without a lab report

1. In a new tab choose Upload document → Try prescription PDF → Start a plan for this date. Show the verification questions. No medicine reminders should exist.
2. Open After the visit. Manually enter a confirmed fictional reminder, choose a language and preview its script. Inspect the exported storyboard, including its start and end dates.
3. Open History → Daily plan and select a reminder date. Download full history, then restore in an empty tab.
4. Add a checked lab table dated 11 August 2026 and confirm the merge. The questions and reminders should still be there. Try another table with an overlapping test in a different unit. Point out the two values and verify that the saved visit is unchanged.

## Team video handoff

Use the language and report that produced the storyboard. Under Watch a finished video, open the team's local MP4 or WebM and confirm the pairing. Play a scene. Show the matching result and its printed limit. If the timing matches, enable script captions. Explain that the team rendered this file separately. The player checks the timing and script snapshot, but the person attaching the file must verify its content. Reloading requires attaching the file again.
