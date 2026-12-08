'use client';

import { useCallback, useEffect, useState } from 'react';
import type { Locale } from '@/i18n/routing';
import type { GuestTablePayload } from '@/utils/live/types';
import GuestTableExperience from './GuestTableExperience';
import './live.css';

export default function PublicGuestTableClient({
  initialPayload,
  venueSlug,
  tableToken,
  initialLocale = 'en',
}: {
  initialPayload: GuestTablePayload;
  venueSlug: string;
  tableToken: string;
  initialLocale?: Locale;
}) {
  const [payload, setPayload] = useState<GuestTablePayload>(initialPayload);
  const [locale, setLocale] = useState<Locale>(initialLocale);

  const apiBase = `/api/live/public/${encodeURIComponent(venueSlug)}/${encodeURIComponent(tableToken)}`;

  const trackEvent = useCallback(
    (eventType: 'hub_open' | 'menu_view' | 'wifi_copy' | 'review_click') => {
      void fetch(apiBase, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'track_event', event_type: eventType }),
      }).catch(() => {});
    },
    [apiBase],
  );

  // Record one NFC/QR hub scan per browser tab visit
  useEffect(() => {
    trackEvent('hub_open');
  }, [trackEvent]);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch(apiBase, { cache: 'no-store' });
      if (!res.ok) return;
      const next = (await res.json()) as GuestTablePayload;
      setPayload(next);
    } catch {
      // Keep current state on transient mobile network drops
    }
  }, [apiBase]);

  // 3-second lightweight live sync while tab is visible so multiple phones at the same table share the exact tab
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void refresh();
      }
    }, 3000);
    const onVisible = () => {
      if (document.visibilityState === 'visible') void refresh();
    };
    window.addEventListener('focus', onVisible);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', onVisible);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [refresh]);

  async function postAction(body: Record<string, unknown>) {
    const res = await fetch(apiBase, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Request failed.');
    setPayload(data as GuestTablePayload);
  }

  return (
    <main className="guest-hub-page">
      <GuestTableExperience
        payload={payload}
        locale={locale}
        onLocaleChange={setLocale}
        onPlaceOrder={input => postAction({ action: 'place_order', ...input })}
        onCallWaiter={() => postAction({ action: 'call_waiter' })}
        onRequestBill={() => postAction({ action: 'request_bill' })}
        onTrackEvent={trackEvent}
      />
    </main>
  );
}
