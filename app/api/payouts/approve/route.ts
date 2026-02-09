import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { approvePayout } from '@/lib/actions/payouts';
import { logPayoutApproved } from '@/lib/audit';

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();

    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Verify user is an admin
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (!profile || profile.role !== 'admin') {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      );
    }

    // Parse request body
    const body = await request.json();
    const { payoutId } = body;

    if (!payoutId) {
      return NextResponse.json(
        { error: 'Missing payout ID' },
        { status: 400 }
      );
    }

    // Get payout details
    const { data: payout } = await supabase
      .from('payouts')
      .select('*')
      .eq('id', payoutId)
      .single();

    if (!payout) {
      return NextResponse.json(
        { error: 'Payout not found' },
        { status: 404 }
      );
    }

    // Approve payout
    const result = await approvePayout(payoutId, user.id);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'Failed to approve payout' },
        { status: 400 }
      );
    }

    // Log audit action
    await logPayoutApproved(user.id, payoutId, payout.tutor_id, payout.total_earnings);

    return NextResponse.json({
      success: true,
      message: 'Payout approved successfully',
    });

  } catch (error: any) {
    console.error('Payout approval error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
