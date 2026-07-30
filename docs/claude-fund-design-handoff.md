# Money Down Capital — Claude UI Design Handoff

## Objective

Redesign the fund and investor-report experience so it feels like a polished,
modern investment dashboard while preserving the existing live-data model and
all accounting logic.

This is a visual and UX redesign. Do not rewrite the spreadsheet model, change
financial calculations, publish investor identities beyond the roster policy
below, or hardcode the current figures.

## Product Context

Money Down Capital groups approved contributions into funds. A fund can have
multiple investing sessions:

- Fund 1 S1 means Fund 1, Session 1.
- Each session has its own memo/report.
- A fund's lifetime position and a single session's P&L are different concepts
  and must remain visually separate.
- The Balance Sheet is the source of truth for contribution status.
- Pending contributions are excluded from approved capital, NAV, and available
  capital.
- Dividends already paid are deducted when reconciling current NAV.
- The fund dashboard shows aggregate fund information only. Per-investor rows
  belong on the roster page, never on `/fund`.

## Investor Disclosure

The roster at `/lps` publishes each limited partner deliberately: their funds,
approved contribution, pro-rata share of each fund, current stake value,
distributions received, and net position. That page is the cap table, and the
call to action invites people onto it. This is a decided policy, not an
oversight — do not "fix" it back to aggregates.

Two rules bound it:

- **Labels, not full names.** An investor is published as a given name plus a
  surname initial (`Ryan M.`), derived from the sheet value at request time. A
  single-token name or handle passes through unchanged. Labels are resolved
  across the whole roster together and the surname widened until each is unique,
  so two people never collapse into one row.
- **The raw name never leaves the server.** `getLpRoster` groups by the raw
  balance-sheet value so positions reconcile, then emits only the label. A full
  name must not appear in rendered HTML or a client payload — verify by
  searching the served response, not by reading the page.

Never publish contact details, or any investor field beyond the money columns
above.

Current status examples pulled from the live sheet:

- Fund 1: Available for Redeployment
- Fund 2: Not Deployed
- Fund 3: Closed — No Capital

Do not hardcode these examples. Render whatever the live sheet returns.

## Current Data Architecture

The website reads four Google Sheets tabs:

- Metrics
- Fund Register
- Fund Sessions
- Balance Sheet — the per-investor ledger, read only by the roster. It also
  supplies the roster's fund grouping, while the NAV apportioned across each
  fund's partners comes from the Fund Register. The two tabs are separate cache
  entries on independent 15-minute windows, so they can briefly disagree after a
  fund is added; an unmatched fund must degrade to "NAV not published" rather
  than imply a zero.

The data is cached for 15 minutes. The manual refresh control has a 60-second
client cooldown and must not bypass the shared upstream cache.

Relevant files:

- `src/lib/fund.ts` — spreadsheet ingestion, parsing, and the LP roster
- `src/lib/live-data.ts` — cache and refresh constants
- `src/lib/links.ts` — outbound URLs used in more than one place
- `src/app/fund/page.tsx` — main fund dashboard
- `src/app/fund/reports/[id]/page.tsx` — individual session memo
- `src/app/lps/page.tsx` — published cap table, by partner and by fund
- `src/components/Ledger.tsx` — shared tiles, pills, and money cells, so the
  fund and roster pages read as one set of books
- `src/components/FundPosition.tsx` — the homepage position band
- `src/components/DataRefreshButton.tsx` — controlled refresh interaction
- `src/components/SessionChart.tsx` — session visualization
- `src/components/ChartTabs.tsx` — chart switching
- `src/components/ReportBanner.tsx` — latest-report banner
- `src/app/globals.css` — shared styling

Preserve the types and live-data behavior unless a visual component needs a
small, justified interface adjustment.

## Required Information Hierarchy

### Main Fund Page

1. Header
   - Money Down Capital / Fund Overview
   - Data freshness indicator
   - Refresh control

2. Executive performance summary
   - Current NAV
   - Approved capital
   - Realized fund P&L
   - Available to deploy
   - Pending contributions, clearly labeled as excluded
   - Dividends paid

3. Fund overview
   - One aggregate row or card per fund
   - Approved capital
   - Current NAV
   - Available to deploy
   - Realized P&L
   - Deployment status
   - Latest session and memo

4. Latest investing session
   - Clearly identify the fund and session
   - Starting bankroll
   - Ending bankroll
   - Session-only P&L and return
   - Session status
   - Link to its memo

5. Lifetime reconciliation
   - Approved capital
   - Plus realized session P&L
   - Less dividends paid
   - Equals current NAV
   - Make the relationship easy to scan without implying that session P&L and
     lifetime NAV are the same number.

6. Session history and investor reports
   - Chronological list or visual timeline
   - Fund/session label, date, performance, status, and memo link

### Session Memo Page

1. Fund/session title and reporting date
2. Management-Reported badge
3. Operational Observations near the top of the page
4. Starting bankroll, ending bankroll, net P&L, and return
5. Session activity or strategy detail
6. Complete management memo
7. Session recording, when available, at the bottom

## Visual Direction

Aim for a serious, premium investment-report aesthetic:

- Strong editorial hierarchy
- Restrained institutional typography
- Dense enough to feel financially useful, but not cluttered
- Warm off-white or neutral canvas rather than a generic SaaS blue dashboard
- Dark ink/charcoal for primary text
- Green for gains and capital available
- Red for losses and closed/no-capital states
- Amber for pending or not-yet-deployed states
- Neutral blue or graphite for informational states
- Tables should remain readable on desktop and become intentional cards or
  horizontal-scroll tables on mobile
- Use subtle borders, dividers, number alignment, and tabular numerals
- Avoid casino-themed imagery, slot-machine ornament, neon effects, or playful
  gambling visuals
- Team portraits are 800×800 webp ink sketches. Supply them as **transparent
  cutouts** — ink coverage becomes opacity — rather than flattening the page
  colour into the plate. The image optimizer re-encodes on delivery and shifts a
  baked background off the page value, which reads as a lighter square. Clear
  near-white paper to fully transparent or a faint veil survives. When replacing
  an existing portrait, change the filename: the optimizer caches by source URL
  and will otherwise keep serving the old encoding
- Avoid fake bank seals, audit stamps, regulatory logos, or anything implying an
  independent audit

Use color to clarify status and financial direction, not to conceal losses.

## UX Requirements

- Make the current NAV and realized P&L immediately understandable.
- Keep pending capital visibly separate from invested/approved capital.
- Make deployment status easy to identify without opening a memo.
- The latest session should not be confused with the fund's lifetime result.
- Every recorded session should expose its memo link.
- Include loading, empty, unavailable-data, and stale-data states.
- Preserve accessible contrast, keyboard navigation, and meaningful focus states.
- Verify desktop, tablet, and mobile layouts.
- Publish investor labels only. A raw balance-sheet name must never reach
  rendered HTML or a client payload — see Investor Disclosure.

## Accounting and Trust Constraints

- Do not change formulas or reinterpret source figures.
- Do not transform negative performance into a positive number or hide it.
- Do not call the reports audited unless an independent audit is actually
  supplied.
- Use `Management-Reported` for the current material.
- Keep the reconciliation visible and internally consistent.
- Do not reintroduce July 23 data.
- Do not invent missing sessions, memos, capital, returns, or strategies.

## Technical Constraints

- This repository uses Next.js 16.2.12 and React 19.
- Read the relevant installed Next.js documentation in
  `node_modules/next/dist/docs/` before changing Next.js APIs or conventions.
- Preserve server-only spreadsheet fetching.
- Do not move investor-level data into client components.
- Do not bypass or shorten the 15-minute upstream cache.
- Reuse existing components where practical, but reorganize the page if that
  materially improves hierarchy.
- Run ESLint and a production build after implementation.

## Deliverables

1. Redesigned `/fund` page
2. Redesigned `/fund/reports/[id]` page
3. Responsive states for both pages
4. Any small reusable presentation components needed
5. A concise summary of the visual decisions
6. ESLint and production-build results

## Definition of Done

- The dashboard looks professional and intentionally designed.
- Fund-level and session-level performance are visually distinct.
- Deployment status, available capital, pending capital, and memo access are
  obvious.
- Operational Observations appear near the top of every session memo page.
- All values still come from the live aggregate spreadsheet model.
- `/fund` carries no per-investor rows, and the roster publishes labels rather
  than full names.
- All accounting checks and application builds continue to pass.
