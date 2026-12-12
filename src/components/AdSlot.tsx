import React from 'react';
import { MONETIZATION_CONFIG } from '@/config/monetization';

interface Props {
  slotId: string;
  className?: string;
}

/**
 * Clean AdSense slot component.
 * Renders nothing while `MONETIZATION_CONFIG.adsense.enabled` is false
 * so the observatory UI stays completely uncluttered during Pages launch.
 */
export const AdSlot: React.FC<Props> = ({ slotId, className = '' }) => {
  if (!MONETIZATION_CONFIG.adsense.enabled || !MONETIZATION_CONFIG.adsense.clientId) {
    return null;
  }

  return (
    <div className={`my-6 flex justify-center no-print ${className}`}>
      <ins
        className="adsbygoogle block w-full max-w-3xl"
        data-ad-client={MONETIZATION_CONFIG.adsense.clientId}
        data-ad-slot={slotId}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  );
};
