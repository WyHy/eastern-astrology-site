/**
 * Zero-cost pluggable monetization & AdSense configuration.
 *
 * How to go live with paid reports:
 * 1. Create a digital product on Gumroad, Ko-fi, or Lemon Squeezy ($6.9 - $9.9).
 * 2. Set `checkoutUrl` to your product checkout URL.
 * 3. Put one of the `validUnlockCodes` (or your Gumroad receipt thank-you code)
 *    in the post-purchase confirmation message so buyers unlock immediately with zero backend.
 */
export const MONETIZATION_CONFIG = {
  /**
   * 'early_access': Shows Early Access unlock modal with free demo/early-bird code & email/checkout CTA.
   * 'external_checkout': Links directly to Gumroad / Ko-fi / Lemon Squeezy checkout + license code unlock.
   */
  mode: 'external_checkout' as 'early_access' | 'external_checkout',

  priceDisplay: {
    en: '$9.90',
    'zh-TW': 'US$9.90',
  },

  originalPriceDisplay: {
    en: '$24.00',
    'zh-TW': 'US$24.00',
  },

  /** Live Gumroad digital product checkout URL */
  checkoutUrl: 'https://wyhycraft.gumroad.com/l/bxkmby',

  /**
   * Offline unlock codes (case-insensitive).
   * - TIANMING-VIP2026: Live Gumroad buyer unlock code delivered on purchase receipt.
   * - TIANMING2026: Creator / early-bird test code.
   */
  validUnlockCodes: ['TIANMING-VIP2026', 'TIANMING2026', 'ASTRAL-VIP', 'BAZI-PRO'],

  /** AdSense stays cleanly disabled until you attach a custom domain & get approved */
  adsense: {
    enabled: false,
    clientId: '', // e.g. 'ca-pub-xxxxxxxxxxxxxxxx'
  },
};
