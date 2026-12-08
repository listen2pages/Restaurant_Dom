'use client';

import { ArrowUpRight, BarChart3, Radio } from 'lucide-react';
import { useLocale } from '@/i18n/navigation';
import { localizedPath } from '@/i18n/routing';

const copy = {
  en: {
    posTab: 'POS Analytics',
    liveTab: 'Live Analytics',
    openLive: 'Open Live',
    ariaLabel: 'Analytics source',
  },
  pl: {
    posTab: 'Analityka POS',
    liveTab: 'Analityka Live',
    openLive: 'Otwórz Live',
    ariaLabel: 'Źródło analityki',
  },
  ru: {
    posTab: 'Аналитика POS',
    liveTab: 'Аналитика Live',
    openLive: 'Открыть Live',
    ariaLabel: 'Источник аналитики',
  },
} as const;

export default function LivePanelTabSwitch({
  activeTab,
  onChange,
  mode = 'workspace',
}: {
  activeTab: 'pos' | 'live';
  onChange: (next: 'pos' | 'live') => void;
  mode?: 'workspace' | 'demo';
}) {
  const locale = useLocale();
  const w = copy[locale];
  const liveHref = localizedPath(mode === 'demo' ? '/demo-live' : '/live', locale);

  return (
    <div className="panel-source-bar">
      <div className="panel-source-tabs" role="tablist" aria-label={w.ariaLabel}>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'pos'}
          className={`panel-source-tab ${activeTab === 'pos' ? 'is-active' : ''}`}
          onClick={() => onChange('pos')}
        >
          <BarChart3 size={15} />
          <span>{w.posTab}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'live'}
          className={`panel-source-tab ${activeTab === 'live' ? 'is-active' : ''}`}
          onClick={() => onChange('live')}
        >
          <Radio size={15} />
          <span>{w.liveTab}</span>
          <span className="workspace-live-dot" aria-hidden="true" />
        </button>
      </div>

      <a
        href={liveHref}
        target="_blank"
        rel="noopener noreferrer"
        className="panel-open-live-link"
      >
        <span className="workspace-live-dot" aria-hidden="true" />
        <span>{w.openLive}</span>
        <ArrowUpRight size={14} />
      </a>
    </div>
  );
}
