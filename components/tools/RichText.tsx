import React from 'react';
import Link from 'next/link';

const TOKEN_RE = /(\[\[[^\]|]+\|[^\]]+\]\]|\[[^\]]+\]\(https?:\/\/[^)\s]+\)|\*\*[^*\n]+\*\*|`[^`\n]+`)/g;

/**
 * Renders prose containing inline internal links (`[[slug|Anchor]]`),
 * verified external links (`[Label](https://...)`), `**bold**`, and `` `code` ``.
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

        if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
          return (
            <strong key={idx} className="font-bold text-[#3f2716]">
              {part.slice(2, -2)}
            </strong>
          );
        }

        if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
          return (
            <code
              key={idx}
              className="rounded bg-[#f1ece2] px-1.5 py-0.5 text-[0.92em] font-semibold text-[#3f2716]"
            >
              {part.slice(1, -1)}
            </code>
          );
        }

        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </>
  );
}
