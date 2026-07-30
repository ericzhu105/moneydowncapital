# Handoff — Fund 2 Session 1 (to Codex)

Fund 2 ran a session and is now insolvent. The memo is written and staged at
[`fund-2-s1-memo.md`](fund-2-s1-memo.md). Everything below is spreadsheet and
Drive work, which the website side does not touch — three tabs need updating and
the memo needs to become a Google Doc.

Source facts, supplied out-of-band by the fund owner:

- Contributions: **Eric $250.00**, **Toby $100.00**, **BJ $100.00** → **$450.00**
  opening capital.
- Investment partner (operator) for the session: **Eric**. The register's
  `Investing Lead(s)` column already reads `Eric` for Fund 2, so that matches.
- Bankroll path: `$450.00 → $729.41` (Sugar Rush), `$729.41 → $443.82`
  (Le Bandit), `$443.82 → $0.00` (Hindi Baccarat).

Derived and checked: Net P&L **−$450.00**, session return **−100.00%**, peak NAV
**$729.41** (+62.09%), peak-to-close **−$729.41 (−100.00%)**, capital multiple
**0.00x**. The three event deltas (+$279.41, −$285.59, −$443.82) sum to exactly
−$450.00, and the three contributions sum to exactly the $450.00 opening.

---

## 1. Balance Sheet (gid 0)

Columns: `Fund | Investor | Contribution | Type | Paid Out | Notes | Status`

**Add one row** — Eric's Fund 2 contribution is missing, which is why published
Fund 2 approved capital reads $200.00 against the $450.00 actually deployed:

```
Fund 2 | Eric | $250.00 |  |  |  | Approved
```

Already correct, no change: `Fund 2 | BJ | $100.00 | Approved`,
`Fund 2 | Toby | $100.00 | Approved`.

**Needs your call:** `Fund 2 | Victor | $300.00 | Pending`. Pending capital is
excluded from approved capital everywhere, so it correctly played no part in this
session — but it is now pending against a fund with no capital left. Leave,
reassign, or void; the memo does not assume either way.

## 2. Fund Register (gid 2127894963)

Columns: `Fund ID | Fund Name | Approved Capital | Pending Capital | Session Count |
Deployed to Date | Active Deployment | Dividends Paid | Current NAV |
Available to Deploy | Realized P&L | Deployment Status | Latest Session |
Latest Memo | Investing Lead(s)`

Current:

```
Fund 2 | Fund 2 | $200.00 | $300.00 | 0 | $0.00 | $0.00 | $0.00 | $200.00 | $200.00 | $0.00 | Not Deployed |  |  | Eric
```

Target:

```
Fund 2 | Fund 2 | $450.00 | $300.00 | 1 | $450.00 | $0.00 | $0.00 | $0.00 | $0.00 | -$450.00 | Closed — No Capital | <session date> | Fund 2 S1 | Eric
```

Changed: approved capital $200 → **$450**, session count 0 → **1**, deployed to
date $0 → **$450**, current NAV $200 → **$0**, available to deploy $200 → **$0**,
realized P&L $0 → **−$450**, status → **Closed — No Capital**, plus latest
session/memo.

## 3. Fund Sessions (gid 635670035)

Columns: `Fund | Session | Internal Label | Date | Starting Balance |
Ending Balance | Profit / Loss | Return | Status | Memo | Peak NAV`

**Add one row:**

```
Fund 2 | S1 | Fund 2 S1 | <session date> | $450.00 | $0.00 | -$450.00 | -100% | Complete | Fund 2 S1 | $729.41
```

**Please fill the Date.** It was not provided, and I will not invent one. Blank
now degrades gracefully — session ordering is by fund number, so the row lands in
the right place either way — but a dated session is what the "latest investing
session" snapshot and its highlight reel key off, so a blank date keeps Fund 2 out
of that slot.

## 4. Drive

The memo body in `fund-2-s1-memo.md` (everything from `MONEY DOWN CAPITAL`
onward) needs to become a Google Doc in the reports folder, with the visual
standard applied. The site discovers memos from Drive, not from this repo, so
until that exists the session has no report page and the banner will not surface
it. Executive Snapshot labels must stay exactly as written — `src/lib/reports.ts`
parses them.

## What changes on the site once this lands

- All-time realized P&L: **−$19,662.00 → −$20,112.00**, and the running loss chart
  on /fund gains a fourth descending point.
- Fund 2 on /fund: `Not Deployed` at $200.00 NAV → `Closed — No Capital` at $0.00.
- /lps: Eric picks up a Fund 2 position, so committed capital rises by $250.00 and
  the roster's combined stake value drops by the $200.00 Fund 2 was carrying.
- Fund 2's cap table stops reading as two partners at $200.00 and becomes three at
  $450.00.

Nothing on the website side is blocked on this — the pages already render whatever
the sheet returns.
