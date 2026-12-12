/**
 * Zero-cost privacy-first analytics configuration.
 * - Never logs birth dates, birth times, or any personal PII.
 * - Supports Cloudflare Web Analytics (0 cookies, free) and/or Google Analytics 4 (free).
 */
export const ANALYTICS_CONFIG = {
  /** Paste your Cloudflare Web Analytics beacon token from Cloudflare Dashboard -> Web Analytics */
  cloudflareBeaconToken: '',
  /** Optional: Paste your GA4 Measurement ID (e.g. 'G-XXXXXXXXXX') for custom conversion funnel events */
  ga4MeasurementId: '',
};
