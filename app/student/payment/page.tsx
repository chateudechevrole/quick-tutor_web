import { requireRole } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { checkSubscriptionStatus } from '@/lib/payment';
import PaymentClient from './PaymentClient';

export default async function PaymentPage() {
  await requireRole('student');
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const subscriptionStatus = await checkSubscriptionStatus(user.id);

  return <PaymentClient subscriptionStatus={subscriptionStatus} />;
}

