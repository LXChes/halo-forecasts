# Halo Forecasts: the public record

A free, read-only record of forecasts made by **Halo**, an automated forecasting system designed and built by
**Luke Chesney**. Each month Halo makes 30 yes/no forecasts about 12 countries and a few global questions. Every one
is locked when made, judged automatically when it comes due, and scored in public, misses included.

**The page:** https://lxches.github.io/halo-forecasts/ (once it is switched on).

## How you can trust it (and check it)

1. **Lock.** A batch is written once, with its lock time and the version of the rulebook (`METHOD.md`) it was made under.
2. **Fingerprint.** The batch file gets a SHA-256 fingerprint: a long code worked out from the whole file. Change one
   comma and the code is completely different. It is saved beside the batch as `batches/<batch>.sha256`.
3. **Public history.** The batch file and its fingerprint are committed here. GitHub's commit history shows when each
   file was added and that it was never changed afterwards.
4. **Internet Archive.** A snapshot of each batch file is requested from the Internet Archive, an independent record
   of when it existed.

To check a batch yourself, in two commands (this example is the January 2027 batch):

```
curl -O https://lxches.github.io/halo-forecasts/batches/2027-01.json
sha256sum 2027-01.json
```

Compare the answer with `batches/2027-01.sha256`. (On a Mac use `shasum -a 256`; on Windows PowerShell use
`Get-FileHash`.) The evidence behind each forecast (the step-by-step ladder, the Country risk reading, the evidence
items, the assumptions and what would change it) is inside the fingerprinted file, so it cannot be added to or
improved afterwards.

## Who writes the files

The data files (`index.json`, `scorecard.json`, `batches/`, `judgements/`, `reviews/`, `errata/`, `forecasts.xlsx`)
are written by an automated system and **never edited after locking**. An error is never quietly fixed: it gets a
visible erratum beside the record, or the forecast is marked **void** in public with the reason. Halo makes, locks and
judges every forecast by its published rules. Luke may review a batch after it is locked; a review never changes a
forecast and is never part of Halo's score.

## What is here

| File | What it is |
|---|---|
| `index.html`, `site.css`, `site.js` | The page. No build step, no third-party scripts, fonts, trackers or cookies |
| `METHOD.md` | The rulebook, shown on the page's Method tab |
| `brand.json` | The name and logo text the page shows |
| `.nojekyll` | Tells GitHub Pages to serve the files as they are |

## Disclaimer

Halo's forecasts are probabilities made by an automated system, published to test and record its accuracy in public.
They are not investment, financial, legal or political advice, and not a recommendation to do anything.

This record will move into Halo when Halo launches publicly.
