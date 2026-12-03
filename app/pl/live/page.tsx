import { languageAlternates } from '@/i18n/routing';
import LiveDashboardClient from '@/components/live/LiveDashboardClient';

export default function LivePage() {
  return <LiveDashboardClient mode="live" />;
}
