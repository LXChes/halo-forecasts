*This is a copy. The authoritative rulebook is `docs/forecasts/FORECASTING-METHOD.md` in Halo's private repository. This copy is version 1.1 (declared 15 December 2026, before any forecast was made). A rule change is a new, dated version added at the bottom, never an edit.*

---

# Halo Forecasts: the method (rulebook)

**Version 1, declared 15 December 2026, before any forecast was made.**

This file is pre-declared, like the Country risk backtest (`CLAUDE.md` rule 7). Its rules are fixed before any
result exists, so nobody can tune them later to make the record look better. **A rule change is a new, dated
version added at the bottom of this file (section 15).** Every forecast records the method version it was made
under, and it is judged and scored under that version. The public Method tab shows this file in plain English.

Approved by Luke on 15 Dec 2026 (see `docs/forecasts/DECISIONS.md`). Where this file says "the batch task", "the
judge task" or "the pack task", it means the scheduled tasks in `docs/forecasts/PLAN.md` Part C.

---

## 1. What Halo forecasts

Each forecast is a yes-or-no question about a public, checkable event, with a probability from Halo, a date by
which it will be known, and a named official source that will settle it.

**Jargon, simply:**
- **Probability:** how likely Halo thinks "yes" is, from 1% to 99%.
- **Base rate:** how often this kind of thing has happened before, in similar cases. It is the "lazy" forecast
  Halo has to beat.
- **Brier score:** the average gap between Halo's probability and what happened, squared. 0 is perfect; 0.25 is
  what always saying 50% scores.
- **Calibration:** whether Halo's 70% calls happen about 70% of the time.
- **Fingerprint (SHA-256):** a short code worked out from a file. Change one comma and the code changes
  completely, so anyone can check a file has not been touched.

## 2. The monthly batch

- **When:** the first Monday of each month. The batch task runs every Monday at 07:40 London time and stops at once
  unless the date is the 1st to the 7th.
- **Size:** 30 forecasts.
  - **24 country forecasts:** exactly 2 for each of the 12 Country risk countries (Brazil, Mexico, Argentina,
    Türkiye, Poland, Egypt, Nigeria, South Africa, India, Indonesia, Vietnam, Pakistan).
  - **6 Global forecasts** across five areas, at most 2 per area: **US and China**; **Europe and
    Russia–Ukraine**; **Middle East and Gulf**; **energy and OPEC**; **global institutions and multilateral
    events** (G20, UN, IMF, WTO, climate summits).
- **Horizon:** every resolve-by date is between 28 and 183 days after the batch is locked. Spread them across
  three bands (up to 2 months, 2 to 4 months, 4 to 6 months), with at least 6 forecasts in each band.
- **If good questions run short:** a batch may be smaller, but never padded with weak questions. Each country still
  gets at least 1. Every shortfall is listed publicly with the batch ("Vietnam: 1 of 2; no clean question this
  month").
- **Bank holidays and late runs:** if the batch task fails, the next Monday's run (still within the 1st to the 7th)
  tries again. A batch is never made outside those dates.

## 3. Question types

Eight types. A batch must include **at least 5 types**, and **no type may have more than 10** of the 30 questions
(about a third), so the record cannot be padded with one easy kind.

| Type | Examples |
|---|---|
| **Elections and votes** | Who wins, turnout above a level, a run-off needed, a referendum passes |
| **Central banks and money** | Rate cut or hike at a named meeting, inflation above a level in an official release |
| **Sanctions and trade measures** | A new designation, a tariff imposed or lifted, an export control announced |
| **Sovereign finance** | An IMF programme or review approved, a rating agency upgrade or downgrade, a debt deal signed |
| **Unrest and conflict** | A state of emergency declared, a ceasefire agreed or broken, a national strike held |
| **Leaders and coups** | A head of government leaves office, a minister of finance replaced, an unconstitutional seizure of power |
| **Laws and policy** | A named bill passed, a treaty ratified, a constitutional change approved |
| **Markets** | A currency, government bond yield or commodity above or below a level on a date (official rates only, section 5) |

## 4. Rules every question must meet

A question that breaks any rule is refused by `tools/forecast/schema.py` and never locked.

1. **Yes or no.** One clear statement, with "Yes if ..." and "No if ..." written out, including what happens on
   edge cases (a delay, a partial result, a recount).
2. **A resolve-by date**, written as "by 23:59 UTC on <date>".
3. **A named primary source** that will publish the answer: a full web address of an official body (election
   commission, central bank, finance ministry, gazette, IMF, OFAC, OFSI, EU Official Journal, UN, OPEC, a rating
   agency's own press release). **And a backup source**, also official where one exists.
4. **A base rate**, with one line on how it was worked out and from what (for example "Brazil's central bank has
   held at 9 of its last 12 meetings").
5. **Not already known.** The answer must not be already reported, scheduled beyond doubt or announced. The batch
   task checks the news and the primary source on the day.
6. **Election questions use only confirmed dates.** An election question may name a date only if the election is at
   level `called` or `fixed` in `data/osint/elections.json` (`CLAUDE.md` rule 1). For `unconfirmed` elections, ask
   only date-free questions (for example "Will an election date be formally called by ...?").
7. **No questions about private individuals.** Public office-holders in their public role only.
8. **No single companies or securities.** No share prices, no company results, no named funds.
9. **No questions about anyone's death or injury**, and none Halo or Luke could influence.
10. **Not too easy.** Probabilities run from 1% to 99%, but **at most 5 questions per batch may be outside 10% to
    90%**. This stops the score being propped up with near-certainties.
11. **Unrest is judged by events, not counts.** Unrest questions name an event that an official act or major
    outlets would confirm (a state of emergency, a curfew, a named strike). Questions based on GDELT counts are
    not allowed in version 1, because the counts are noisy and depend on coverage.

## 5. Market questions

- They are settled **only by official published rates**: ECB euro reference rates, a central bank's own official
  fixing or reference rate, government bond yields published by the issuing treasury or central bank, US Treasury
  yields (treasury.gov), the OPEC basket price (opec.org), and EIA prices (eia.gov).
- **FMP and Alpha Vantage are never used** to make, judge, cite or display a public forecast. Their licences do not
  cover public display (`data/licensing/evidence.json`).
- **Each market question carries a history check:** the share of past periods of the same length in which the series
  moved at least that far, worked out from the same official series over at least 10 years where it exists (fewer
  only if the series is shorter, and the length is stated). This is the question's base rate. If no official series
  exists, Halo does not ask that question.
- Wording is impersonal: "Will the ECB reference rate for TRY be above 45.00 on ...?" Never "should you buy".

**Dated note, 15 December 2026 (Step 4 licence checks: section 14 applied, no rule changed).** Section 14 already
says public pages show only data from sources cleared in `data/licensing/evidence.json`. The licence checks found:
- **Cleared (provisional, read through a fetch service):** ECB reference rates, US Treasury rates, Federal Reserve
  Board data, EIA prices and IMF statistical data. Each is credited as its terms ask ("Source: ECB", "Source: U.S.
  Energy Information Administration (month year)", and so on), and a history check is labelled "calculated by Halo".
- **Not cleared: the OPEC basket price.** OPEC's terms forbid displaying its material beyond occasional educational
  use, so no market question may use it. Oil-price questions use EIA's Brent or WTI prices instead. OPEC press
  releases may still be linked for OPEC or OPEC+ decisions, stated in Halo's own words.
- **Not yet checked:** the other official publishers in the code's list (for example the 12 countries' central banks).
  `schema.py` refuses a market question on any publisher without a clearance, until one is recorded.

## 6. Making the forecast

- **The probability** is a whole number from 1 to 99.
- **The reason** is at most 60 words, in Halo's own words: the main drivers and what would change the answer.
- **Sources:** 2 to 4, each a title, outlet or body, date and web address. News digest articles and Country risk data
  may be used as research; restricted sources may not be cited (section 5, and `CLAUDE.md` rule 3).
- **From version 1.1 (section 16), every forecast also carries an evidence pack** that shows, step by step, how the
  probability was reached from the base rate, with the Country risk reading as a stated factor for country questions.
- **Made once, never updated.** Version 1 has no revisions. A forecast is judged on the probability it was locked
  with.

## 7. Locking and proof

1. The batch task checks every question with `schema.py`. A batch with any failure is not locked; the failing
   questions are dropped or fixed before locking, and anything dropped is listed in the run log.
2. **Lock:** the batch is written once to Halo's database, with the lock time (UTC) and the method version.
   Records are write-once: the database rules allow no edit and no delete after locking.
3. **Fingerprint:** `fingerprint.py` works out the SHA-256 of the batch's public fields, saved as JSON with sorted
   keys, UTF-8 and no spaces, so the same batch always gives the same fingerprint. It is stored with the batch.
4. **Public copy:** the batch file and its fingerprint are committed to the public `halo-forecasts` repository, and
   an Internet Archive snapshot of the batch file is requested.
5. **Anyone can check:** the Method tab explains how to download a batch file, compute its SHA-256 and compare it with
   the published fingerprint.

**Mistakes after locking.** A locked record is never changed.
- **A typo** that does not change the meaning: an erratum note is added beside the record, which itself stays as it
  was.
- **An unclear question** is judged by its written "Yes if / No if" lines as they stand.
- **A question that truly cannot be judged as written** (for example the source stops existing) is marked **void**,
  with the reason shown publicly. Voids are left out of the score but counted and listed. If more than 2 in a batch
  are voided, the Scorecard says so.

## 8. Judging (resolution)

The judge task runs every Tuesday and Friday at 08:20 London time. It looks at every open forecast whose
resolve-by date passed at least 3 days ago, plus any "yes" that may already have happened early.

**The ladder, in order:**
1. **The primary source** named in the question.
2. **The backup source.**
3. **Two independent major outlets** that both clearly report the outcome: Reuters, AP, AFP, Bloomberg, the
   Financial Times or the BBC. They must be two different organisations reporting separately. Two outlets
   repeating the same wire story count as one.
4. **Still unclear:** re-checked at every judge run until **30 days after the resolve-by date**. Then the forecast is
   marked **unresolved**, shown publicly with the reason, and left out of the score.

**Outcomes:** `yes`, `no`, `unresolved` or `void`.
- **Early yes:** if the event happens before the resolve-by date, the question resolves "yes" on the day it is
  confirmed.
- **Early no:** only when "yes" has become impossible (for example the election was held and someone else won).
  Otherwise "no" waits for the date.
- **Every judgement records** the outcome, the date it was judged, the source address(es) used, which ladder step
  settled it, and one line in Halo's own words on what happened.
- **Later corrections:** a judgement stands unless the primary source itself publishes a correction within 30 days
  of it. Then the judgement is corrected with a visible note showing the old and new outcomes.
- **Luke never judges a question.** The judge task does, by these rules.

## 9. Scoring

Only `yes` and `no` outcomes are scored. Every score is shown with **"based on N forecasts"**.

- **Headline, hit rate:** the share of resolved forecasts where Halo was on the side that happened (above 50% and it
  happened, or below 50% and it did not). A forecast of exactly 50% counts as half.
- **Brier score:** the average of (probability − outcome)², with the probability as a fraction (0.73) and the
  outcome as 1 for yes and 0 for no. Lower is better.
- **Against the base rate:** the same Brier score worked out for each question's base rate, on the same questions.
  Shown as "Halo's Brier 0.18 vs base rate 0.22" and as **skill**, which is 1 − (Halo's Brier ÷ the base rate's
  Brier). Above 0 means Halo beat the base rate. The coin-flip reference of 0.25 is shown alongside.
- **Calibration chart:** forecasts grouped in ten bands (0–10%, 10–20% ... 90–100%), each showing how often they
  came true. **Shown once 50 forecasts have resolved.** A band with fewer than 5 forecasts is drawn faded and
  labelled "too few".
- **Splits** (by country, Global, type and horizon band) are shown only where at least 10 have resolved. Otherwise
  "too few yet".
- **Crowd comparison:** where Metaculus or Good Judgment Open asked the same question, their forecast on the lock date
  is shown beside Halo's, and both are scored on those questions only. This is shown only after their terms are
  checked and recorded in `data/licensing/evidence.json` (`CLAUDE.md` rule 2).
- **Luke's review marks** ("agree", "I'd go higher", "I'd go lower") are shown beside each forecast. They are
  **never mixed into Halo's score**. Once at least 20 "higher" or "lower" marks have resolved, the Scorecard shows how
  often Luke's nudges pointed the right way.

## 10. Where it is stored

| What | Where | Public? |
|---|---|---|
| A batch's summary (lock time, method version, fingerprint, count, shortfalls) | Halo database `forecasts/<batch>`, document `_batch` | Yes |
| Each forecast (question, Yes/No lines, date, sources, base rate, probability, reason, type, area) | `forecasts/<batch>`, one document per id, for example `2027-01-TUR-1` or `2027-01-GLB-3` | Yes |
| Each judgement (outcome, date, sources, ladder step, note) | `judgements/<batch>`, one document per id, written once (a correction is a new, linked document) | Yes |
| The scorecard (all figures in section 9) | `scorecard/latest` | Yes |
| Luke's review marks and the sign-off date | `reviews/<batch>` (only Luke can write) | The marks and date, yes. Any note he adds, no |
| Files waiting for a repo commit (fallback) | `forecasts-pending/<batch>` | No |
| Run logs, dropped questions, research notes | `forecasts-log/<run>` | No |
| Public copy | `halo-forecasts` repo: `batches/<batch>.json`, `batches/<batch>.sha256`, `judgements/`, `scorecard.json`, `forecasts.xlsx` | Yes |

The exact paths may be adjusted in Step 5 to fit the database's path rules. If so, the change is recorded here as a
dated note without changing any other rule.

**Dated note, 15 December 2026 (Step 5: paths only, no rule changed).** The database counts path parts: an even number
names a document, an odd number a collection. `forecasts/<batch>` is a document, so it cannot also hold a document
`_batch` and one document per id. The paths used are:

| What | Path |
|---|---|
| A batch's summary | document `forecasts/<batch>` (the batch documents are listed from the collection `forecasts`) |
| Each forecast | `forecasts/<batch>/items/<id>` |
| Each judgement (a correction is a new, linked document in the same place) | `judgements/<batch>/items/<id>` |
| The scorecard | `scorecard/latest` (unchanged) |
| Luke's review marks and sign-off date | `reviews/<batch>` (unchanged) |
| Any note Luke adds to a review | his private area, `data/users/<his id>/fcnote_<batch>`, never in `reviews/<batch>` |
| Fallback files and run logs | `forecasts-pending/<batch>`, `forecasts-log/<run>` (unchanged) |

## 11. Wording on the site

- **On every forecast and on the Scorecard:** "Halo's forecasts are probabilities made by an automated system,
  published to test and record its accuracy in public. They are not investment, financial, legal or political
  advice, and not a recommendation to do anything."
- **How this differs from the simulator** (one line on the Method tab): "Halo's simulator explores 'what if'
  scenarios and is not a forecast. The Forecasts section is different: these are real, dated predictions, locked
  when made and scored when they come due."
- The existing "not a forecast" lines on the simulator, briefs and workings stay as they are. They remain accurate
  about those features.
- **Credit:** "Forecasts by Halo, an automated forecasting system designed and built by Luke [surname]." On each batch:
  "Reviewed by Luke, <date>", or "Awaiting review" if the review hasn't been done. Halo must never say Luke made,
  researched or confirmed a forecast.

## 12. Luke's monthly review

After a batch is locked, Luke may mark each forecast "agree", "I'd go higher" or "I'd go lower" in a private review
panel. The review never changes a forecast, never delays the lock and never affects Halo's score. If he skips a
month, the batch shows "Awaiting review".

## 13. If a scheduled task cannot do part of its job (fallbacks)

| If this fails | What happens instead |
|---|---|
| **The repo commit** | The batch is still locked and fingerprinted. The files wait in `forecasts-pending/<batch>`. The monthly pack asks Luke to say "commit pending forecasts" in his Halo Project chat, and that session commits them with the **original fingerprint and lock time**. |
| **The Internet Archive snapshot** | The failure is logged and the monthly pack lists a ready-made save link for Luke to click. |
| **Rebuilding `forecasts.xlsx`** | The previous file stays, with its "last updated" date. The next judge run tries again. |
| **The database write** | Nothing is published anywhere, so a half-saved batch never appears. The next Monday run (within the 1st to the 7th) tries again. After two failures the pack asks Luke to open the Project chat. |
| **Judging** | The ladder in section 8 applies: re-checks, then "unresolved" after 30 days. |

**Rule for every fallback:** a late commit or snapshot never changes a forecast's wording, probability or lock time.
The fingerprint made on the batch day is the one that counts. If files committed later do not match it, the
mismatch is shown publicly, not hidden.

## 14. Safety

- Public pages show only data from official sources or sources cleared in `data/licensing/evidence.json`. GDELT, where
  used as research, is cited with a link to gdeltproject.org.
- No questions about private people or single companies (section 4).
- Whether market forecasts are close to financial promotion or advice is **a question for a solicitor**
  (`docs/PUBLIC-LAUNCH-CHECKLIST.md`, LAUNCH-061). The wording in section 11 is a current leaning, not legal
  approval.

## 15. Version history

| Version | Date | What changed | Why |
|---|---|---|---|
| 1 | 15 Dec 2026 | First declaration, before any forecast | Approved by Luke, 15 Dec 2026 |
| 1.1 | 15 Dec 2026 | Adds section 16: the evidence pack, the probability ladder, Country risk as a stated factor, and the three information levels. Sections 1 to 15 unchanged | Approved by Luke, 15 Dec 2026 (F-17, F-18), before any forecast was made, so no forecast was ever made under version 1 alone |

## 16. Version 1.1: the evidence pack (declared 15 December 2026, before any forecast)

Version 1.1 adds to version 1 and changes none of its rules. It applies from the first batch (`2027-01`). Its purpose:
anyone should be able to see **why** Halo gave a probability, and judge whether the evidence available at the time
supported it, not just whether the call came true.

### 16.1 The probability ladder

1. **Start from the base rate** (section 4 rule 4; for a market question, its history check).
2. **Apply 1 to 5 factors.** Each factor is one line in Halo's own words, a whole number of percentage points up or
   down, and the evidence items it rests on (16.3). No single factor may move the probability more than 30 points.
3. **The ladder must add up exactly:** the base rate rounded to a whole number, plus the points of every factor,
   equals the locked probability (1 to 99). `schema.py` refuses a forecast whose ladder does not add up.
4. **Honest label.** The factors are Halo's judgement, set out step by step. There is no statistical model and no
   fitted weights. The site says so beside every ladder: "A judgement set out step by step, not a statistical model."

### 16.2 Country risk as a stated factor

- **Every country forecast (the 24 a month) includes exactly one factor of kind `country-risk`.** Global forecasts
  include one only if the question is about one of the 12 countries.
- It names the Country risk pillar or pillars that bear on the question type, gives their scores and inputs with
  the year each input covers, and the date of the Country risk build it read (`meta.built` in
  `data/osint/country.json`).

  | Question type | Pillars to cite |
  |---|---|
  | Elections, leaders and coups, laws and policy | P2 governance (World Bank GE, RQ, RL, CC) and P1 stability (World Bank PV, UCDP deaths) |
  | Central banks, sovereign finance, markets | P3 inflation (World Bank), with GDP growth as an input where relevant |
  | Unrest and conflict | P1 stability and P4 GDELT unrest (with its GDELT citation) |
  | Sanctions and trade | The sanctions listings (OFAC, UK) and P2 governance |

- **Its points may be 0, and must be between −10 and +10.** Country risk is built from slow-moving yearly data, so it
  is a weak guide to a question that resolves within 6 months. A 0 needs one line saying why (for example "yearly
  governance scores say little about a single rate decision").
- The scores use **the formulas already on the page and in the backtest** (`osint.js`, `tools/osint/backtest.py`),
  read through `tools/forecast/country_snapshot.py`. Version 1.1 adds no new formula and does not change the
  pre-declared backtest (`CLAUDE.md` rule 7).
- A pillar with no data is shown as "Not available" and never filled (`CLAUDE.md`).

### 16.3 Evidence items

- **2 to 8 per forecast.** Each has: a name, the value and unit, the period it covers, the date Halo read it, the
  source (an id in `data/licensing/evidence.json`, or a cleared market publisher, section 5) and a link. Figures Halo
  worked out are labelled "calculated by Halo".
- **Only cleared sources.** A value may appear only if its source has `publicOk: true` (or is a cleared market
  publisher). Values from other sources may inform research but go only in the private run log, never on a public
  page. News articles stay as sources (section 6), described in Halo's own words, never quoted at length.
- **No hindsight.** Every "period covers" and "date read" is on or before the lock time. `schema.py` refuses a later
  date. The evidence pack is locked and fingerprinted with the forecast, so it cannot be added to or improved later
  (`CLAUDE.md` rule 8). Data that is revised afterwards is never swapped in.

### 16.4 Assumptions and what would change it

- **Assumptions:** up to 40 words, the main thing taken as given.
- **What would change it:** up to 40 words, the development that would move the probability most, and which way.
- These sit beside the reason (section 6, up to 60 words), which stays.

### 16.5 The three information levels

| Level | What | Where |
|---|---|---|
| 1. Public forecast | Question, Yes/No lines, resolve-by date, probability, reason, type, area, base rate and how it was worked out, sources, outcome and judgement evidence, method and scorecard | Halo page, mini-site, JSON files, `forecasts.xlsx` (unchanged) |
| 2. Public evidence pack | The ladder, the Country risk factor, the evidence items, assumptions and what would change it, as at lock time | The same places: a "Show evidence" fold on each forecast, inside the batch JSON (fingerprinted), and an Evidence tab in `forecasts.xlsx` |
| 3. Private | Source code beyond what is already public, credentials, run logs, dropped questions, research notes, values from uncleared sources, Luke's private review notes | `forecasts-log/<run>`, `forecasts-pending/<batch>`, Luke's private area; never published |

### 16.6 What version 1.1 does not change

Judging (section 8), scoring (section 9: the locked probability is scored, never the ladder's parts), the question
rules (sections 3 to 5), storage paths (section 10) and the fallbacks (section 13). A batch is still refused whole
if any forecast fails a check.
