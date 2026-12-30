'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';

type HeroVideoProps = {
  src: string;
  poster: string;
  ariaLabel: string;
  className?: string;
};

type NetworkConnection = {
  saveData?: boolean;
};

export default function HeroVideo({ src, poster, ariaLabel, className = 'rd-hero-video' }: HeroVideoProps) {
  const [mountVideo, setMountVideo] = useState(false);
  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const connection = (navigator as Navigator & { connection?: NetworkConnection }).connection;
    if (reducedMotion || connection?.saveData) {
      return;
    }

    const start = () => setMountVideo(true);
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(start, { timeout: 1500 });
      return () => window.cancelIdleCallback(id);
    }

    const timer = window.setTimeout(start, 600);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <>
      <Image
        src={poster}
        alt={ariaLabel}
        fill
        priority
        sizes="(max-width: 1024px) 100vw, 560px"
        className="object-contain"
      />
      {mountVideo && (
        <video
          className={className}
          src={src}
          poster={poster}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-label={ariaLabel}
          onCanPlay={() => setVideoReady(true)}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            opacity: videoReady ? 1 : 0,
            transition: 'opacity 300ms ease',
          }}
        />
      )}
    </>
  );
}
