/**
 * Privacy-first funnel event tracker.
 * Strictly anonymous interaction events (never records birth dates, times, or personal info).
 */
export type FunnelEventName =
  | 'chart_generated'
  | 'tab_viewed'
  | 'kline_mode_toggled'
  | 'ziwei_mode_toggled'
  | 'share_card_downloaded'
  | 'checkout_clicked'
  | 'dossier_unlocked'
  | 'pdf_exported'
  | 'compatibility_calculated'
  | 'daily_iching_cast'
  | 'locale_switched';

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export function trackEvent(
  eventName: FunnelEventName,
  params: Record<string, string | number | boolean> = {}
): void {
  if (typeof window === 'undefined') return;

  try {
    // 1. Forward to GA4 if configured
    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, params);
    }

    // 2. Keep lightweight anonymous local counter for creator QA
    const key = 'bazimap_funnel_stats';
    const raw = window.localStorage.getItem(key);
    const stats: Record<string, number> = raw ? JSON.parse(raw) : {};
    stats[eventName] = (stats[eventName] ?? 0) + 1;
    window.localStorage.setItem(key, JSON.stringify(stats));
  } catch {
    // Never break UX if storage or analytics is blocked
  }
}
