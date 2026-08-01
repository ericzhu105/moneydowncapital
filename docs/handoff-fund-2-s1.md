# Fund 2 Session 1 — correction record

Fund 2 Session 1 is published in the live spreadsheet and Google Drive. On
August 1, 2026, management corrected Eric's approved contribution and loss
upward by $300.00 and attributed that loss to Blackjack.

Corrected source facts, supplied out-of-band by the fund owner:

- Contributions: **Eric $550.00**, **Toby $100.00**, **BJ $100.00** →
  **$750.00** opening capital.
- Investment partner (operator): **Eric**.
- Bankroll path: `$750.00 → $450.00` (Blackjack),
  `$450.00 → $729.41` (Sugar Rush), `$729.41 → $443.82` (Le Bandit), and
  `$443.82 → $0.00` (Hindi Baccarat).

Derived and checked: Net P&L **−$750.00**, session return **−100.00%**, peak NAV
**$750.00**, peak-to-close drawdown **−$750.00 (−100.00%)**, and capital multiple
**0.00x**. The four event deltas (−$300.00, +$279.41, −$285.59, −$443.82) sum
to exactly −$750.00, and the three approved contributions sum to exactly the
$750.00 opening capital.

## 1. Balance Sheet (gid 0)

Columns: `Fund | Investor | Contribution | Type | Paid Out | Notes | Status`

Corrected live row:

```
Fund 2 | Eric | $550.00 |  | $0.00 | Fund 2 S1 contribution; includes $300 Blackjack loss | Approved
```

The existing BJ and Toby rows remain approved at $100.00 each. Victor's
`Fund 2 | Victor | $300.00 | Pending` row remains unchanged; pending capital is
excluded from approved capital, NAV, deployed capital, and the session memo.

## 2. Fund Register (gid 2127894963)

The formula-driven live row now resolves to:

```
Fund 2 | Fund 2 | $750.00 | $300.00 | 1 | $750.00 | $0.00 | $0.00 | $0.00 | $0.00 | -$750.00 | Closed — No Capital |  | Fund 2 S1 | Eric
```

## 3. Fund Sessions (gid 635670035)

The live row now resolves to:

```
Fund 2 | S1 | Fund 2 S1 |  | $750.00 | $0.00 | -$750.00 | -100% | Complete | Fund 2 S1 | $750.00
```

The session date remains blank because no date was provided. Do not invent one.

## 4. Drive memo

The live [Fund 2 S1 Google Doc](https://docs.google.com/document/d/1hDtp2AELncGjwtwWH3gG0wTMjp0AoVwMde_pL7E3M0E/edit)
now includes Blackjack as the opening `$750.00 → $450.00` loss and reconciles
the Executive Snapshot, partner basis, NAV bridge, commentary, and methodology
to the corrected −$750.00 result. Connector readback, HTML structure, and the
two-page PDF render were verified after the edit.

## Verified site-fed totals after the correction

- Approved investor capital: **$23,350.00**
- Total session allocations: **$23,350.00**
- Realized session P&L: **−$20,412.00**
- Current NAV: **$638.00**
- Total dividends paid: **$2,300.00**
- Reconciliation check: **$0.00**
- Combined session peak NAV: **$45,000.53**

The website already renders the spreadsheet values dynamically. `/fund` remains
aggregate-only, while `/lps` derives Eric's public label server-side and shows
the corrected Fund 2 contribution and position without exposing a raw full name.
