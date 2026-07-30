<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Investor disclosure

The roster at `/lps` publishes limited partners on purpose — funds, contribution,
share, stake value, distributions, net position — under a derived label (given
name plus surname initial), never a full name, and the raw balance-sheet name
must not reach rendered HTML or a client payload. `/fund` stays aggregate-only.
Before changing anything that renders investor data, read the Investor
Disclosure section of
[`docs/claude-fund-design-handoff.md`](docs/claude-fund-design-handoff.md).

## Investing-session memos

When converting a new raw investing-session Google Doc into an investor memo,
follow [`docs/investing-session-memo-standard.md`](docs/investing-session-memo-standard.md).
Use the numerical bankroll path as the accounting authority, preserve the raw
source meaning, disclose ambiguities, and keep the exact labels required by the
fund-report parser.
