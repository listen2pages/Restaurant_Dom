import { languageAlternates } from '@/i18n/routing';
import type { ReactNode } from 'react';
import WorkspaceShell from '@/components/WorkspaceShell';
import { DemoTopbarTools } from "@/localized/ru/components/demo/DemoExperience";

export default function DemoLayout({ children }: { children: ReactNode }) {
  return (
    <WorkspaceShell mode="demo" topbarExtra={<DemoTopbarTools />}>
      {children}
    </WorkspaceShell>
  );
}
