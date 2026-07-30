# Investing Session Memo Standard

Use this standard whenever a raw investing-session log is converted into a
Money Down Capital investor memo. The July 26 memo is the visual reference; this
file is the content, accounting, and verification standard for all new sessions.

## Source-of-truth rules

1. Treat the numerical bankroll path as the accounting authority. Derive each
   event's P&L from `NAV after - NAV before`; do not trust a handwritten
   `WIN`/`LOSS` label when it conflicts with the numbers.
2. Normalize arrows, commas, currency symbols, and cents without changing the
   stated values.
3. Count an exact repeated event only once. Disclose every removed duplicate in
   `Methodology & Assumptions`.
4. Check continuity between events. If one event's closing value does not equal
   the next event's opening value, do not silently repair it; disclose the break
   and use only a clearly supported interpretation.
5. Treat intermediate values in a path as intragame peaks or troughs. The last
   number is the event close unless the source explicitly identifies a transfer,
   withdrawal, or redeposit.
6. Never invent duration, contributions, withdrawals, fees, taxes, ownership,
   allocations, or strategy explanations. Use `Not provided` or `TBD`.
7. Clearly label recommendations and assumptions. Do not present either as a
   recorded fact or a repeatable edge.

## Required calculations

- `Net P&L = Closing NAV - Opening capital`
- `Session return = Net P&L / Opening capital`
- `Capital multiple = Closing NAV / Opening capital`
- `Peak-to-close drawdown = Closing NAV - Peak NAV`
- `Peak-to-close drawdown % = (Closing NAV - Peak NAV) / Peak NAV`

Round displayed currency to two decimals and percentages to two decimals. The
capital bridge must reconcile exactly to headline Net P&L.

## Required memo structure

Keep this order and use native Google Docs headings and tables:

1. `MONEY DOWN CAPITAL`
2. `Alternative Gaming Strategy P&L & Investor Report`
3. Reporting period, session duration, and `Status: Unaudited`
4. High-risk management-report banner and scope statement
5. `Operational observations`
6. `Executive Snapshot`
7. `Capital Account & NAV Bridge`
8. `Strategy-Level Activity`
9. `Cash Movements & Investor Reconciliation`
10. `Management Commentary`
11. `Methodology & Assumptions`
12. `Risk & Reporting Notes`

### Executive Snapshot fields

Use the exact labels below because `src/lib/reports.ts` parses them:

- `Opening capital`
- `Closing NAV`
- `Net P&L`
- `Session return`
- `Peak NAV`
- `Peak-to-close drawdown`
- `Session duration`
- `Capital multiple`

### Activity ledger

Use four columns:

| Strategy | Reported path | Derived P&L | Outcome |
| --- | --- | --- | --- |

Include every unique sequential event. Derive `Outcome` from the numeric path.
When an event contains an intermediate peak followed by a final loss, preserve
the full path and describe the final outcome precisely.

## Voice: Operational observations

`Operational observations` is the one deliberately funny section — deadpan
"management report" prose that invents harmless operating *superstitions* from
the session's real games and swings. Keep it dry and self-serious, as if these
are genuine findings.

- Tie the jokes to what actually happened: the games played, the peak, the
  strategy that lost the most, the way it ended. Reference real figures.
- Always frame the flavor as provisional: "These observations will be tracked
  across future sessions before being treated as repeatable operating
  advantages."
- Land on a wry directive — a "We will no longer …" line (e.g. the reference
  memo's *"We will no longer use the Irish VPN."*).
- **Flavor only.** Never invent financial figures, contributions, payouts,
  ownership, or an actual repeatable edge — the numbers stay exact; only the
  color is made up.

Reference lines: *"favorable results in Hindi Baccarat and Le Digger … We will
no longer use the Irish VPN"*; *"Le Bandit performed precisely as its name
promised … We will no longer take a fourth Mines round personally."*

## Fund ownership & LP capture

Ownership is a **recorded fact when provided out-of-band** (e.g. the fund owner
states who funded a session), and only then. Never infer allocations from the
play log.

- When ownership is known, state it in `Cash Movements & Investor Reconciliation`:
  each LP, their approved contribution, and their percentage of the fund. A
  single funder is "Sole limited partner — <Name> (100% of Fund N)".
- Opening capital is the sum of approved LP contributions to that fund. It must
  equal the Executive Snapshot `Opening capital`.
- Mirror the same ownership into the **Balance Sheet** tab (gid 0), one row per
  investor per fund: `Fund | Investor | Contribution | Type | Paid Out | Notes |
  Status`. Contribution is currency; `Status` is `Approved` or `Pending`
  (pending is excluded from aggregate capital). This is the private tab that
  feeds `/lps`; keep it consistent with the memo.
- If ownership is not provided, use `Not provided` — do not invent it.

Worked example — **Fund 4 S1**: solo-funded by Avi. One Balance Sheet row
`Fund 4 | Avi | $5,000.00 | | | | Approved`, and a matching
`Cash Movements & Investor Reconciliation` line naming Avi as the 100% LP.

## Visual standard

- Letter pages with 54 pt margins and a very light blue-gray page background.
- Arial throughout.
- Centered 24 pt navy title and centered blue subtitle.
- Navy management-report banner with white text.
- Green operational-observations callout.
- 15 pt navy section headings with a thin blue bottom border.
- Tables use navy header rows, white bold header text, 9.5 pt body text, subtle
  gray borders, six-point horizontal cell padding, and alternating white/light
  gray rows.
- Prefer fixed-width columns matching the July 26 memo. Keep tables within the
  page width and pin header rows for multipage tables.
- Use native date chips for concrete reporting dates.

## Website compatibility

The website discovers Google Docs recursively from the shared Drive folder and
refreshes them on its normal cache interval. A new memo must:

- have a date in the file title or body, preferably
  `Investing (Month D P&L)`;
- retain the exact Executive Snapshot labels above;
- state opening and closing values as currency;
- keep session P&L separate from lifetime balance-sheet P&L; and
- avoid adding template or standards documents inside the report folder, since
  every Google Doc there is eligible for discovery.

## Completion checklist

1. Recompute every event and confirm the event deltas sum to headline Net P&L.
2. Confirm the opening-to-closing change equals headline Net P&L.
3. Confirm peak NAV and peak-to-close drawdown from the full path.
4. Confirm duplicate and ambiguity disclosures match the live source.
5. Verify native headings, tables, pinned header rows, and the date chip.
6. Export to PDF, inspect every page, and repair clipping, cramped cells,
   awkward page breaks, orphaned headings, or leftover placeholders.
7. Confirm the raw reference memo was not modified.
