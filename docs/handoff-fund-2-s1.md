# Fund 2 Session 1 — correction record

Fund 2 Session 1 is published in the live spreadsheet and Google Drive. On
August 1, 2026, management set Eric's total approved commitment to $2,143.00 and
directed a full-loss Blackjack simulation for the published session.

Corrected source facts, supplied out-of-band by the fund owner:

- Contributions: **Eric $2,143.00**, **Toby $100.00**, **BJ $100.00** →
  **$2,343.00** opening capital.
- Investment partner (operator): **Eric**.
- Simulated bankroll path: `$2,343.00 → $0.00` (Blackjack).

Derived and checked: Net P&L **−$2,343.00**, session return **−100.00%**, peak
NAV **$2,343.00**, peak-to-close drawdown **−$2,343.00 (−100.00%)**, and capital
multiple **0.00x**. The single event delta sums exactly to −$2,343.00, and the
three approved contributions sum exactly to the $2,343.00 opening capital.

## 1. Balance Sheet (gid 0)

Columns: `Fund | Investor | Contribution | Type | Paid Out | Notes | Status`

Corrected live row:

```
Fund 2 | Eric | $2,143.00 |  | $0.00 | Fund 2 S1 contribution; $2,143 simulated Blackjack loss | Approved
```

The existing BJ and Toby rows remain approved at $100.00 each. Victor's
`Fund 2 | Victor | $300.00 | Pending` row remains unchanged; pending capital is
excluded from approved capital, NAV, deployed capital, and the session memo.

## 2. Fund Register (gid 2127894963)

The formula-driven live row now resolves to:

```
Fund 2 | Fund 2 | $2,343.00 | $300.00 | 1 | $2,343.00 | $0.00 | $0.00 | $0.00 | $0.00 | -$2,343.00 | Closed — No Capital |  | Fund 2 S1 | Eric
```

## 3. Fund Sessions (gid 635670035)

The live row now resolves to:

```
Fund 2 | S1 | Fund 2 S1 |  | $2,343.00 | $0.00 | -$2,343.00 | -100% | Complete | Fund 2 S1 | $2,343.00
```

The session date remains blank because no date was provided. Do not invent one.

## 4. Drive memo

The live [Fund 2 S1 Google Doc](https://docs.google.com/document/d/1hDtp2AELncGjwtwWH3gG0wTMjp0AoVwMde_pL7E3M0E/edit)
now discloses the management-directed `$2,343.00 → $0.00` Blackjack simulation
and reconciles the Executive Snapshot, partner basis, NAV bridge, commentary,
and methodology to the −$2,343.00 result. Connector readback, HTML structure,
and the two-page PDF render were verified after the edit.

## Verified site-fed totals after the correction

- Approved investor capital: **$24,943.00**
- Total session allocations: **$24,943.00**
- Realized session P&L: **−$22,005.00**
- Current NAV: **$638.00**
- Total dividends paid: **$2,300.00**
- Reconciliation check: **$0.00**
- Combined session peak NAV: **$46,593.53**

The website already renders the spreadsheet values dynamically. `/fund` remains
aggregate-only, while `/lps` derives Eric's public label server-side and shows
the corrected Fund 2 contribution and position without exposing a raw full name.
