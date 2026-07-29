/**
 * Session naming for display. The ledger and the Drive memos both use the
 * shorthand "Fund 1 S1"; investors read the spelled-out form, so expand it at
 * the display boundary and leave the stored identifiers untouched (they are
 * still what the sheet and the memo titles are matched on).
 *
 * "Fund 1 S1" → "Fund 1 Session 1"
 */
export function formatSessionName(raw: string): string {
  return raw.replace(/\bS(\d+)\b/g, "Session $1");
}

/**
 * The same name with the fund prefix dropped, for places that already say which
 * fund they belong to: "Fund 1 S1" in a Fund 1 row → "Session 1".
 */
export function sessionOnly(raw: string, fundId: string): string {
  const full = formatSessionName(raw);
  const prefix = `${fundId} `;
  return full.startsWith(prefix) ? full.slice(prefix.length) : full;
}
