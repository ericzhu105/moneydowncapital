# Fund 5 Session 1 — correction record

Fund 5 Session 1 is published in the live spreadsheet and Google Drive. On
August 7, 2026, management recorded a further **$2,000.00 blackjack deployment
contributed by Henry**, deployed and lost in full. It is **additive** to the
$2,000.00 "additional end deployment" already published — it does not
re-describe it.

Corrected source facts, supplied out-of-band by the fund owner:

- New contribution: **Henry $2,000.00**, `Approved`, Fund 5.
- Deployment: `$2,000.00 → $0.00` at blackjack, after the recorded bankroll had
  already closed at $0.00.

Derived and checked:

| | Before | After |
| --- | --- | --- |
| Contributed capital | $7,500.00 | **$9,500.00** |
| Deployed capital | $7,000.00 | **$9,000.00** |
| Undeployed cash | $500.00 | $500.00 |
| Distributions | $4,000.00 | $4,000.00 |
| Net P&L | -$3,000.00 | **-$5,000.00** |
| Fund return | -40.00% | **-52.63%** |
| Peak session balance | $16,990.10 | $16,990.10 |
| Closing deployed NAV | $0.00 | $0.00 |
| Retained-value multiple | 0.60x | **0.47x** |

The nine P&L-bearing events sum to exactly -$5,000.00, and retained value
($500.00 undeployed + $4,000.00 distributed = $4,500.00) less contributed
capital of $9,500.00 gives the same -$5,000.00 by the second route. Both bases
agree, so the memo reconciles with no unexplained gap.

The memo content is staged at [`fund-5-s1-memo.md`](fund-5-s1-memo.md).
Everything below is spreadsheet and Drive work, which the website side does not
touch — the site renders these values dynamically and needs no code change to
pick them up.

## 1. Balance Sheet (gid 0)

Columns: `Fund | Investor | Contribution | Type | Paid Out | Notes | Status`

Add one row:

```
Fund 5 | Henry | $2,000.00 |  | $0.00 | Fund 5 S1 contribution; $2,000 blackjack loss | Approved
```

Every existing Fund 5 row is unchanged.

**Spell the investor exactly `Henry`.** `getLpRoster` groups by the raw sheet
name, so this spelling merges with the existing `Fund 3 | Henry | $1,000.00 |
Approved` row and publishes one LP holding **$3,000.00 approved across Fund 3
and Fund 5**. Any other spelling ("Henry L", "henry ") creates a second,
separate LP on `/lps`. `Henry` is a single token, so it passes through
`shortenInvestorName` unchanged and no full name reaches rendered HTML.

## 2. Fund Register (gid 2127894963)

Fund 5's row moves by these deltas:

- `Approved Capital`: **+$2,000.00** → $9,500.00
- `Deployed to Date` / session opening allocations: **+$2,000.00** → $9,000.00
- `Realized P&L`: **-$2,000.00** → -$5,000.00
- `Pending Capital`, `Dividends Paid` ($4,000.00), `Current NAV` ($500.00
  undeployed cash), `Available to Deploy`, `Session Count`, `Deployment Status`,
  `Latest Session`, and `Latest Memo`: unchanged.

## 3. Fund Sessions (gid 635670035)

The Fund 5 S1 row's P&L moves to **-$5,000.00** and its starting bankroll /
deployed basis by **+$2,000.00**. `Peak NAV` stays at **$16,990.10**. The
session date remains blank because none was provided. Do not invent one.

> **Not verified from the live sheet.** The published Fund 5 rows in sections 2
> and 3 could not be read from this environment, so the figures above are stated
> as deltas and end-state values rather than as paste-ready rows. Check each
> column against the live sheet before applying, and confirm the `Checks` tab
> reconciliation returns to $0.00 afterwards.

## 4. Drive memo

The live [Fund 5 S1 Google Doc](https://docs.google.com/document/d/1XDeVx0V-NHfNQClN7-rWCcNtMos7MWJolYZE2sfNdDE/edit)
needs the content in [`fund-5-s1-memo.md`](fund-5-s1-memo.md) applied: the new
`Blackjack (Henry)` ledger row, the corrected Executive Snapshot, the
reconciliation paragraph, the commentary, and the methodology correction note.

Keep the metric labels exactly as published — `src/lib/reports.ts` parses
`Net P&L`, `Peak session balance`, and `Fund return` out of the plain-text
export to build the report card on `/fund`. Renaming any of them silently drops
the metric.

## 5. Site-fed totals

Aggregate metrics on `/fund` move by:

- Approved investor capital: **+$2,000.00**
- Total session allocations: **+$2,000.00**
- Realized session P&L: **-$2,000.00**
- Current NAV, total dividends paid, combined session peak NAV: unchanged
- Reconciliation check: must remain **$0.00**

`/fund` stays aggregate-only. `/lps` derives Henry's public label server-side
and will show the Fund 5 contribution, share, stake value, and net position
without exposing a raw balance-sheet name.
