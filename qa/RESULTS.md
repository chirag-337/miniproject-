# Reader evaluation

The browser benchmark in `qa/ocr-matrix.mjs` uses 18 generated images. Every image contains the same four fictional rows. Six rendering conditions are applied to three text styles. No patient records, cloud account or clinical assessment are involved.

| Run | Exact rows | Rows requiring review | Missing | Incorrect complete rows | Extra rows | Flagged rows with an incorrect filled field |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Two scales alone | 52 | 18 | 0 | 2 | 0 | 3 |
| Two scales, explicit unit spellings and decimal checks | 52 | 20 | 0 | 0 | 0 | 0 |

A complete match means five equal strings, including unit case and both limits. A blank field puts the row in the review column. The last column is a subset of that column. A test name that was never returned counts as missing. Rows that do not correspond to expected labels are counted separately.

The second run filled 52 out of 72 rows exactly, or 72.2%. The rules moved inconsistent unit spellings into review and cleared suspicious paired limits. Both passes can still make the same mistake. These rules were refined on the same fixtures, so these numbers describe regression behaviour only. They do not estimate accuracy on unseen reports.

## Reproduce

1. In a clean checkout run `npm install`, then `npm run build`.
2. Install the test tools with `npm install --no-save --ignore-scripts playwright-core@1.55.0 @sparticuz/chromium@140.0.0` on Linux.
3. Run `node qa/ocr-matrix.mjs`. The script serves local files through Playwright routes. Check each per-image log as well as the summary. Font availability and browser versions affect recognition.
4. Run `npm test` and `node browser-test.mjs` for parser, boundary, storage and user workflow checks. The browser test simulates authenticated requests and a provider outage.

Before presenting stronger accuracy claims, freeze the rules and evaluate on separate, unseen fictional documents with different layouts, values, lighting, angles and fonts. Handwriting, accuracy of translations and clinical usefulness require separate evaluation.

## Printed prescription layout checks

Run `node test.mjs`. For each supported set of four, five or six columns, the test generates every permutation and encodes each as separate cells, pipe-delimited text and tab-delimited text. The assertions compare the entire normalized output against known fictional fields. All 2,592 combinations passed locally. Negative cases include duplicated headings, truncated rows, a malformed repeated heading and disagreements between OCR passes.

These cases exercise parsing with known cell boundaries. They do not measure how often PDF extraction or OCR recovers those boundaries from hospital documents. No patient documents were used.
