'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';

const ChartPlaceholder = () => (
  <div
    className="h-[280px] rounded-xl bg-[#f7f2e8] animate-pulse"
    aria-hidden="true"
  />
);

const DynamicLandingCharts = dynamic(() => import('./LandingCharts'), {
  ssr: false,
  loading: ChartPlaceholder,
});

export default function LazyLandingCharts({ compact = false }: { compact?: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      const timer = window.setTimeout(() => setVisible(true), 0);
      return () => window.clearTimeout(timer);
    }

    const observer = new IntersectionObserver(
      entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '250px' },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef}>
      {visible ? <DynamicLandingCharts compact={compact} /> : <ChartPlaceholder />}
    </div>
  );
}
