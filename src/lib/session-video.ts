// Per-session highlight videos. Matched by fund number so it works whether the
// caller passes the raw label ("Fund 3 S1") or the formatted name
// ("Fund 3 Session 1"). A session with no mapped video simply shows no player.
export function videoForSession(name: string | null | undefined): string | null {
  if (!name) return null;
  if (/fund\s*3\b/i.test(name)) return "/fund-3-recording.mp4";
  // if (/fund\s*1\b/i.test(name)) return "/fund-1-highlight.mp4"; // add when provided
  return null;
}
