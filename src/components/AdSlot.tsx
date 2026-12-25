import { useEffect, useRef } from 'react';
import { SITE_CONFIG } from '../config/site';

interface AdSlotProps {
  slotId: string;
  format?: 'auto' | 'horizontal' | 'rectangle' | 'vertical';
  className?: string;
}

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

const ADSENSE_SCRIPT_ID = 'google-adsense-script';

export function AdSlot({ slotId, format = 'auto', className = '' }: AdSlotProps) {
  const clientId = SITE_CONFIG.adsense.clientId.trim();
  const cleanSlotId = slotId.trim();
  const pushedRef = useRef(false);

  useEffect(() => {
    if (!clientId || !cleanSlotId) return;

    if (!document.getElementById(ADSENSE_SCRIPT_ID)) {
      const script = document.createElement('script');
      script.id = ADSENSE_SCRIPT_ID;
      script.async = true;
      script.crossOrigin = 'anonymous';
      script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(clientId)}`;
      document.head.appendChild(script);
    }

    if (!pushedRef.current) {
      pushedRef.current = true;
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch {
        // Ignore duplicate push or ad-blocker errors
      }
    }
  }, [clientId, cleanSlotId]);

  // Keep the page clean and zero-overhead until AdSense is approved and configured
  if (!clientId || !cleanSlotId) {
    return null;
  }

  const minHeightClass =
    format === 'vertical'
      ? 'min-h-[500px]'
      : format === 'rectangle'
        ? 'min-h-[200px]'
        : 'min-h-[100px]';

  return (
    <aside
      aria-label="Advertisement"
      className={`no-print w-full flex flex-col items-center justify-center ${minHeightClass} ${className || 'my-6'}`}
    >
      <span className="text-[11px] text-slate-400 mb-1.5">Advertisement</span>
      <ins
        className="adsbygoogle block w-full"
        data-ad-client={clientId}
        data-ad-slot={cleanSlotId}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </aside>
  );
}
