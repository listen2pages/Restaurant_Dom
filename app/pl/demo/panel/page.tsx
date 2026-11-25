import { languageAlternates } from '@/i18n/routing';
import { loadDemoPanel } from '@/utils/demo/server';
import DemoPanelClient from './DemoPanelClient';

export const dynamic = 'force-dynamic';

export default async function DemoPanelPage() {
  const data = await loadDemoPanel();
  return (
    <DemoPanelClient
      months={data.months}
      existing={data.existing}
      reportPeriods={data.reportPeriods}
    />
  );
}
