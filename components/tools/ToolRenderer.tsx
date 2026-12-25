'use client';

import dynamic from 'next/dynamic';
import type { ToolEngineGroup } from '@/utils/seo/types';

const CalculatorEngine = dynamic(() => import('./CalculatorEngine'), {
  loading: () => <ToolSkeleton />,
});
const GeneratorEngine = dynamic(() => import('./GeneratorEngine'), {
  loading: () => <ToolSkeleton />,
});
const ChecklistLogEngine = dynamic(() => import('./ChecklistLogEngine'), {
  loading: () => <ToolSkeleton />,
});

function ToolSkeleton() {
  return (
    <div className="rounded-2xl border border-[#e4ddd1] bg-[#fffdf9] p-6 animate-pulse">
      <div className="h-5 w-48 rounded bg-[#efe8dc] mb-4" />
      <div className="grid gap-4 sm:grid-cols-3 mb-4">
        <div className="h-12 rounded-lg bg-[#f7f2e8]" />
        <div className="h-12 rounded-lg bg-[#f7f2e8]" />
        <div className="h-12 rounded-lg bg-[#f7f2e8]" />
      </div>
      <div className="h-32 rounded-xl bg-[#faf7f2]" />
    </div>
  );
}

export default function ToolRenderer({ slug, engine }: { slug: string; engine: ToolEngineGroup }) {
  if (engine === 'calculator') return <CalculatorEngine slug={slug} />;
  if (engine === 'generator') return <GeneratorEngine slug={slug} />;
  return <ChecklistLogEngine slug={slug} />;
}
