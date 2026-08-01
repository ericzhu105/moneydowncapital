# Fund 2 · Session 1 — Investor Memo

Content computed to the [memo standard](investing-session-memo-standard.md) from
the corrected Fund 2 S1 bankroll path. The live Google Doc and spreadsheet were
reconciled to this version on August 1, 2026. **Do not modify the raw reference
log.** Keep the exact Executive Snapshot labels — `src/lib/reports.ts` parses
them.

---

MONEY DOWN CAPITAL

Alternative Gaming Strategy P&L & Investor Report

Reporting period: July 2026 | Session duration: Not provided | Status: Unaudited

**HIGH-RISK ALTERNATIVE GAMING STRATEGY — MANAGEMENT PERFORMANCE REPORT**

Money Down Capital deploys risk capital across selected slot products and
table-game wagering strategies. This report summarizes realized session
performance and the operating approach used to manage a highly variable return
profile.

## Operational observations

Blackjack opened the session by losing $300.00, reducing NAV from $750.00 to
$450.00 before Sugar Rush rebuilt it to $729.41. Le Bandit and Hindi Baccarat
then completed the drawdown. Management has therefore classified Blackjack
under “things lost,” not capital preservation. These observations will be
tracked across future sessions before being treated as repeatable operating
advantages. We will no longer call the first loss diversification.

## Executive Snapshot

| Metric | Value | Metric | Value |
| --- | --- | --- | --- |
| Opening capital | $750.00 | Closing NAV | $0.00 |
| Net P&L | −$750.00 | Session return | −100.00% |
| Peak NAV | $750.00 | Peak-to-close drawdown | −$750.00 (−100.00%) |
| Session duration | Not provided | Capital multiple | 0.00x |

Money Down Capital recorded a −$750.00 session loss, reducing NAV from $750.00 to
$0.00. Peak NAV was the $750.00 opening capital; the highest post-Blackjack
bankroll was $729.41. The session ended in a complete peak-to-close drawdown and
a 0.00x closing capital multiple. Fund 2 is insolvent at the close.

## Capital Account & NAV Bridge

| Stage | NAV Before | NAV After | Change |
| --- | --- | --- | --- |
| Blackjack | $750.00 | $450.00 | −$300.00 (−40.00%) |
| Sugar Rush | $450.00 | $729.41 | +$279.41 (+62.09%) |
| Le Bandit | $729.41 | $443.82 | −$285.59 (−39.16%) |
| Hindi Baccarat | $443.82 | $0.00 | −$443.82 (−100.00%) |

Headline Net P&L is measured opening-to-closing: $750.00 → $0.00 = −$750.00. The
four event deltas sum to −$750.00, so the bridge reconciles exactly to the
headline figure with no unexplained gap.

## Strategy-Level Activity

| Strategy | Reported path | Derived P&L | Outcome |
| --- | --- | --- | --- |
| Blackjack | $750.00 → $450.00 | −$300.00 | Loss |
| Sugar Rush | $450.00 → $729.41 | +$279.41 | Gain — highest post-Blackjack NAV $729.41 |
| Le Bandit | $729.41 → $443.82 | −$285.59 | Loss |
| Hindi Baccarat | $443.82 → $0.00 | −$443.82 | Loss — full drawdown to zero |

## Cash Movements & Investor Reconciliation

| Item | Value |
| --- | --- |
| Contributions (approved) | $750.00 |
| Limited partner — Eric | $550.00 (73.33% of Fund 2) |
| Limited partner — Toby | $100.00 (13.33% of Fund 2) |
| Limited partner — BJ | $100.00 (13.33% of Fund 2) |
| Investment partner (operator) | Eric |
| Distributions paid | $0.00 |
| Closing NAV attributable to LPs | $0.00 |

Fund 2 was funded by three limited partners — **Eric** ($550.00), **Toby**
($100.00) and **BJ** ($100.00) — totalling the $750.00 of opening capital.
**Eric** acted as the investment partner for this session and is also its largest
LP. No distributions were paid this session. With closing NAV at $0.00, each
partner's pro-rata closing position is $0.00: Eric −$550.00, Toby −$100.00, BJ
−$100.00.

## Management Commentary

The session was profitable for exactly one round. Blackjack first removed
$300.00, Sugar Rush recovered $279.41, Le Bandit more than offset that gain, and
Hindi Baccarat exhausted the remaining $443.82. The operating lesson is to stop
or reassess after the opening Blackjack loss and to avoid committing the whole
remaining bankroll to a single final round. Stated as a risk-control
recommendation, not as evidence of a repeatable edge.

## Methodology & Assumptions

- **Rounding in the source path:** the Le Bandit leg was supplied as opening at
  `729`, while the preceding Sugar Rush leg closes at `$729.41`. Read as an
  abbreviation of the same figure rather than a $0.41 movement — the only
  interpretation under which the path stays continuous and the event deltas sum
  exactly to the headline −$750.00. The bridge uses $729.41.
- **Ownership is a recorded fact supplied out-of-band** by the fund owner (Eric
  $550.00, Toby $100.00, BJ $100.00). It was not inferred from the play log.
- **Management correction:** Eric's approved contribution and loss are $300.00
  higher than first reported. The correction is recorded as the opening
  Blackjack leg, `$750.00 → $450.00`, and is reflected in the live Balance Sheet,
  Fund Sessions, Fund Register, and Google Doc.
- **Victor's $300.00 in Fund 2 is `Pending`** on the Balance Sheet and is
  therefore excluded from approved capital, from opening capital, and from this
  reconciliation — consistent with its treatment everywhere else on the site. It
  is not part of the $750.00 deployed.
- Session duration is **not provided** in the source.
- No duplicate events were removed: the four strategies are distinct sequential
  events.

## Risk & Reporting Notes

Unaudited management report of a single high-variance gaming session. Not a
guarantee of future performance and not evidence of a repeatable edge. Session
P&L is kept separate from lifetime balance-sheet P&L.
