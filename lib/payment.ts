import { createClient } from '@/lib/supabase/server';

export interface SubscriptionStatus {
  hasActiveSubscription: boolean;
  subscription?: {
    id: string;
    status: string;
    plan_type: string;
    current_period_end: string | null;
  };
}

/**
 * Check if a user has an active subscription
 */
export async function checkSubscriptionStatus(userId: string): Promise<SubscriptionStatus> {
  const supabase = await createClient();
  
  const { data: subscription } = await supabase
    .from('subscriptions')
    .select('*')
    .eq('user_id', userId)
    .eq('status', 'active')
    .single();

  if (!subscription) {
    return { hasActiveSubscription: false };
  }

  // Check if subscription has expired
  if (subscription.current_period_end) {
    const periodEnd = new Date(subscription.current_period_end);
    const now = new Date();
    if (periodEnd < now) {
      // Subscription expired, update status
      await supabase
        .from('subscriptions')
        .update({ status: 'expired' })
        .eq('id', subscription.id);
      
      return { hasActiveSubscription: false };
    }
  }

  return {
    hasActiveSubscription: true,
    subscription: {
      id: subscription.id,
      status: subscription.status,
      plan_type: subscription.plan_type,
      current_period_end: subscription.current_period_end,
    },
  };
}

