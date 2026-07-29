/**
 * Shared freshness policy for public Google Drive / Sheets data.
 *
 * Next's persistent fetch cache means every visitor shares the same response
 * during this window. A page reload does not create another upstream request.
 * After the window expires, the next visited ISR page refreshes in the
 * background and concurrent requests are collapsed by the platform.
 */
export const LIVE_DATA_REVALIDATE_SECONDS = 15 * 60;
export const LIVE_DATA_REFRESH_LABEL = "every 15 minutes";
export const LIVE_DATA_REFRESH_COOLDOWN_SECONDS = 60;
