'use client';

import { ArrowUpRight, Nfc, Radio } from 'lucide-react';
import { useLocale } from '@/i18n/navigation';
import { localizedPath } from '@/i18n/routing';

const copy = {
  en: {
    badge: 'LIVE SERVICE · OPENS IN NEW TAB',
    title: 'Live Floor Plan & NFC / QR Table Ordering',
    desc: 'Interactive 2D floor map, kitchen order display (KDS), shared table tabs across multiple guest phones, waiter calls, bill requests, printable QR sheets, and DIY ($5) or Free Branded NFC starter chips.',
    ctaWorkspace: 'Open Live',
    ctaDemo: 'Launch Interactive Live Demo',
  },
  pl: {
    badge: 'USŁUGA LIVE · OTWIERA SIĘ W NOWEJ KARCIE',
    title: 'Plan sali na żywo i zamówienia NFC / QR ze stolika',
    desc: 'Interaktywna mapa sali, ekran kuchni (KDS), wspólny rachunek dla wielu telefonów, wezwania kelnera, prośby o rachunek, kody QR do druku oraz opcja DIY ($5) lub darmowy zestaw chipów NFC.',
    ctaWorkspace: 'Otwórz Live',
    ctaDemo: 'Uruchom interaktywne demo Live',
  },
  ru: {
    badge: 'СЕРВИС LIVE · ОТКРЫВАЕТСЯ В НОВОЙ ВКЛАДКЕ',
    title: 'План зала Live и заказы за столиком по NFC / QR',
    desc: 'Интерактивная карта зала, экран кухни (KDS), общий счёт с нескольких телефонов, вызов официанта, запрос счёта, печать QR-кодов и чипы NFC: DIY ($5) или бесплатный фирменный набор.',
    ctaWorkspace: 'Открыть Live',
    ctaDemo: 'Запустить интерактивное демо Live',
  },
} as const;

export default function LiveLaunchCard({ mode = 'workspace' }: { mode?: 'workspace' | 'demo' }) {
  const locale = useLocale();
  const w = copy[locale];
  const href = localizedPath(mode === 'demo' ? '/demo-live' : '/live', locale);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="workspace-live-banner"
    >
      <div className="workspace-live-banner-copy">
        <span className="workspace-live-banner-badge">
          <span className="workspace-live-dot" />
          {w.badge}
        </span>
        <h2>{w.title}</h2>
        <p>{w.desc}</p>
      </div>
      <div className="workspace-live-banner-cta">
        <span className="workspace-live-cta-pill">
          <Radio size={15} />
          <span>{mode === 'demo' ? w.ctaDemo : w.ctaWorkspace}</span>
          <ArrowUpRight size={16} />
        </span>
        <span className="workspace-live-banner-sub">
          <Nfc size={13} /> QR + NFC
        </span>
      </div>
    </a>
  );
}
