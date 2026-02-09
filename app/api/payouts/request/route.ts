import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { requestPayout, calculatePayoutBalance } from '@/lib/actions/payouts';
import { logPayoutRequested } from '@/lib/audit';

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

    // Verify user is a tutor
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (!profile || profile.role !== 'tutor') {
      return NextResponse.json(
        { error: 'Only tutors can request payouts' },
        { status: 403 }
      );
    }

    // Parse request body
    const body = await request.json();
    const { amount, bankName, accountNumber, accountHolder } = body;

    // Validate required fields
    if (!amount || !bankName || !accountNumber || !accountHolder) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Check available balance
    const balance = await calculatePayoutBalance(user.id);
    if (amount > balance.availableBalance) {
      return NextResponse.json(
        { 
          error: 'Insufficient balance',
          availableBalance: balance.availableBalance 
        },
        { status: 400 }
      );
    }

    // Request payout
    const result = await requestPayout({
      tutorId: user.id,
      amount: parseFloat(amount),
      bankName,
      accountNumber,
      accountHolder,
    });

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'Failed to request payout' },
        { status: 400 }
      );
    }

    // Log audit action
    const ipAddress = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown';
    await logPayoutRequested(user.id, result.payoutId!, parseFloat(amount), bankName);

    return NextResponse.json({
      success: true,
      payoutId: result.payoutId,
      message: 'Payout request submitted successfully',
    });

  } catch (error: any) {
    console.error('Payout request error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

// GET endpoint to check available balance
export async function GET(request: NextRequest) {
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

    // Calculate balance
    const balance = await calculatePayoutBalance(user.id);

    return NextResponse.json({
      success: true,
      balance,
    });

  } catch (error: any) {
    console.error('Balance check error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
