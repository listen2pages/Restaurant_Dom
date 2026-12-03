import { redirect } from 'next/navigation';
import { createClient } from '@/utils/supabase/server';
import { isSubscriber } from '@/utils/supabase/subscription';

export const metadata = {
  title: 'Live — Obsługa sali',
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
