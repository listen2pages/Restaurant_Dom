import { languageAlternates } from '@/i18n/routing';
import LiveDashboardClient from '@/components/live/LiveDashboardClient';

export default function DemoLivePage() {
  return <LiveDashboardClient mode="demo" />;
}
