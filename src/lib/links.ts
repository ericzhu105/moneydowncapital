// Outbound destinations that appear in more than one place. Kept here so a
// changed invite or form doesn't get updated in the masthead and missed on the
// page that also links to it. Client-safe: plain constants only.

export const DISCORD_INVITE = "https://discord.gg/A6vASFpEwp";

export const BECOME_AN_LP_FORM =
  "https://docs.google.com/forms/d/e/1FAIpQLSfXt8lKdqxAysN_iPag-AoNEcSqyNWiSwDxKHwHZBLreHM3Ew/viewform?usp=header";

// Same form, embed variant — rendered inline on /lps rather than opening Google.
export const BECOME_AN_LP_FORM_EMBED =
  "https://docs.google.com/forms/d/e/1FAIpQLSfXt8lKdqxAysN_iPag-AoNEcSqyNWiSwDxKHwHZBLreHM3Ew/viewform?embedded=true";
