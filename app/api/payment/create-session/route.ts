import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { requireRole } from '@/lib/auth';

// Payment Simulation - Directly activates subscription without real payment gateway

export async function POST(request: Request) {
  try {
    await requireRole('student');
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { planType } = body; // 'monthly' or 'yearly'

    if (!planType || !['monthly', 'yearly'].includes(planType)) {
      return NextResponse.json({ error: 'Invalid plan type' }, { status: 400 });
    }

    // Simulate payment - directly activate subscription
    // Calculate period end date
    const periodEnd = new Date();
    if (planType === 'monthly') {
      periodEnd.setMonth(periodEnd.getMonth() + 1);
    } else {
      periodEnd.setFullYear(periodEnd.getFullYear() + 1);
    }

    // Check for existing subscription
    const { data: existingSubscription } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('user_id', user.id)
      .single();

    if (existingSubscription) {
      // Update existing subscription
      const { error } = await supabase
        .from('subscriptions')
        .update({
          status: 'active',
          plan_type: planType,
          current_period_end: periodEnd.toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', existingSubscription.id);

      if (error) throw error;
    } else {
      // Create new subscription
      const { error } = await supabase
        .from('subscriptions')
        .insert({
          user_id: user.id,
          status: 'active',
          plan_type: planType,
          current_period_end: periodEnd.toISOString(),
        });

      if (error) throw error;
    }

    return NextResponse.json({ 
      success: true, 
      message: 'Subscription activated successfully (Payment Simulated)',
      planType 
    });

  } catch (error: any) {
    console.error('Payment simulation error:', error);
    return NextResponse.json({ error: 'Failed to activate subscription' }, { status: 500 });
  }
}

