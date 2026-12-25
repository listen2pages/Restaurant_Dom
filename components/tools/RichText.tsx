import React from 'react';
import Link from 'next/link';

const TOKEN_RE = /(\[\[[^\]|]+\|[^\]]+\]\]|\[[^\]]+\]\(https?:\/\/[^)\s]+\))/g;

/**
 * Renders prose containing inline internal links (`[[slug|Anchor]]`) and
 * verified external links (`[Label](https://...)`).
 * Pure Server-safe component with zero HTML injection.
 */
export function RichText({ text }: { text: string }) {
  const parts = text.split(TOKEN_RE);

  return (
    <>
      {parts.map((part, idx) => {
        if (part.startsWith('[[') && part.endsWith(']]')) {
          const inner = part.slice(2, -2);
          const pipeIdx = inner.indexOf('|');
          if (pipeIdx > 0) {
            const rawTarget = inner.slice(0, pipeIdx).trim();
            const label = inner.slice(pipeIdx + 1).trim();
            const href = rawTarget.startsWith('/') ? rawTarget : `/tools/${rawTarget}`;
            return (
              <Link
                key={idx}
                href={href}
                className="font-semibold text-[#19613e] underline decoration-[#19613e]/40 underline-offset-4 transition-colors hover:text-[#0f3d26] hover:decoration-[#0f3d26]"
              >
                {label}
              </Link>
            );
          }
        }

        if (part.startsWith('[') && part.includes('](http')) {
          const match = /^\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)$/.exec(part);
          if (match) {
            const [, label, url] = match;
            return (
              <a
                key={idx}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#5c3a21] underline decoration-[#b87333]/50 underline-offset-4 transition-colors hover:text-[#19613e]"
              >
                {label}
              </a>
            );
          }
        }

        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </>
  );
}
