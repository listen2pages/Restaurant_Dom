import { languageAlternates } from '@/i18n/routing';
import { redirect } from 'next/navigation';
import { createClient } from '@/utils/supabase/server';
import { isSubscriber } from '@/utils/supabase/subscription';

export const metadata = {
 alternates: { canonical: "/live", languages: languageAlternates("/live") },
  title: "Live — Floor & Ordering",
  robots: { index: false, follow: false },
};

export default async function LiveLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  if (!(await isSubscriber(supabase, user.id))) redirect('/pricing');
  return <>{children}</>;
}
