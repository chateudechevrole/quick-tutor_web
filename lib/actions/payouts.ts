// Server Actions for Payout Management
'use server';

import { createClient } from '@/lib/supabase/server';

export interface PayoutBalance {
  totalEarnings: number;
  pendingPayouts: number;
  availableBalance: number;
  completedBookings: number;
}

/**
 * Calculate tutor's available balance for payout
 */
export async function calculatePayoutBalance(tutorId: string): Promise<PayoutBalance> {
  try {
    const supabase = await createClient();

    // Get all completed bookings where tutor received payment
    const { data: bookings, error: bookingsError } = await supabase
      .from('bookings')
      .select('tutor_earnings, platform_fee, total_amount')
      .eq('tutor_id', tutorId)
      .eq('status', 'completed')
      .not('tutor_earnings', 'is', null);

    if (bookingsError) throw bookingsError;

    const totalEarnings = bookings?.reduce((sum, booking) => sum + (booking.tutor_earnings || 0), 0) || 0;

    // Get all existing payouts (both pending and completed)
    const { data: payouts, error: payoutsError } = await supabase
      .from('payouts')
      .select('total_earnings')
      .eq('tutor_id', tutorId);

    if (payoutsError) throw payoutsError;

    const pendingPayouts = payouts?.reduce((sum, payout) => sum + (payout.total_earnings || 0), 0) || 0;

    return {
      totalEarnings,
      pendingPayouts,
      availableBalance: Math.max(0, totalEarnings - pendingPayouts),
      completedBookings: bookings?.length || 0,
    };
  } catch (error) {
    console.error('Error calculating payout balance:', error);
    return {
      totalEarnings: 0,
      pendingPayouts: 0,
      availableBalance: 0,
      completedBookings: 0,
    };
  }
}

export interface RequestPayoutParams {
  tutorId: string;
  amount: number;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
}

export interface RequestPayoutResult {
  success: boolean;
  payoutId?: string;
  error?: string;
}

/**
 * Submit a payout request
 */
export async function requestPayout(params: RequestPayoutParams): Promise<RequestPayoutResult> {
  try {
    const supabase = await createClient();

    // Validate amount
    if (params.amount < 50) {
      return {
        success: false,
        error: 'Minimum payout amount is RM 50.00',
      };
    }

    // Check available balance
    const balance = await calculatePayoutBalance(params.tutorId);
    if (params.amount > balance.availableBalance) {
      return {
        success: false,
        error: `Insufficient balance. Available: RM ${balance.availableBalance.toFixed(2)}`,
      };
    }

    // Validate bank details
    if (!params.bankName || !params.accountNumber || !params.accountHolder) {
      return {
        success: false,
        error: 'Please provide all bank details',
      };
    }

    // Calculate platform fee (10%)
    const platformFee = params.amount * 0.1;

    // Create payout record
    const { data: payoutData, error: payoutError } = await supabase
      .from('payouts')
      .insert({
        tutor_id: params.tutorId,
        total_earnings: params.amount,
        platform_fee_total: platformFee,
        period_start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        period_end: new Date().toISOString().split('T')[0],
      })
      .select()
      .single();

    if (payoutError) throw payoutError;

    // Create notification for tutor
    await supabase.from('notifications').insert({
      user_id: params.tutorId,
      type: 'payout_requested',
      data: {
        payout_id: payoutData.id,
        amount: params.amount,
        platform_fee: platformFee,
        status: 'pending',
        bank_name: params.bankName,
        account_holder: params.accountHolder,
      },
      is_read: false,
    });

    // Get all admin users
    const { data: admins } = await supabase
      .from('profiles')
      .select('id')
      .eq('role', 'admin');

    // Create notification for each admin
    if (admins && admins.length > 0) {
      const adminNotifications = admins.map(admin => ({
        user_id: admin.id,
        type: 'payout_requested',
        data: {
          payout_id: payoutData.id,
          tutor_id: params.tutorId,
          amount: params.amount,
          platform_fee: platformFee,
          status: 'pending',
          requires_approval: true,
        },
        is_read: false,
      }));

      await supabase.from('notifications').insert(adminNotifications);
    }

    return {
      success: true,
      payoutId: payoutData.id,
    };
  } catch (error: any) {
    console.error('Error requesting payout:', error);
    return {
      success: false,
      error: error.message || 'Failed to submit payout request',
    };
  }
}

export interface PayoutHistory {
  id: string;
  total_earnings: number;
  platform_fee_total: number;
  period_start: string;
  period_end: string;
  created_at: string;
  status?: string; // You may want to add status column to payouts table
}

/**
 * Get tutor's payout history
 */
export async function getPayoutHistory(tutorId: string): Promise<PayoutHistory[]> {
  try {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from('payouts')
      .select('*')
      .eq('tutor_id', tutorId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return data || [];
  } catch (error) {
    console.error('Error fetching payout history:', error);
    return [];
  }
}

export interface ApprovePayout {
  success: boolean;
  error?: string;
}

/**
 * Admin: Approve a payout request
 * Note: This should only be callable by admins (add RLS check)
 */
export async function approvePayout(payoutId: string, adminId: string): Promise<ApprovePayout> {
  try {
    const supabase = await createClient();

    // Verify admin role
    const { data: admin } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', adminId)
      .single();

    if (!admin || admin.role !== 'admin') {
      return {
        success: false,
        error: 'Unauthorized: Admin access required',
      };
    }

    // Get payout details
    const { data: payout } = await supabase
      .from('payouts')
      .select('*, tutor:tutor_id(full_name)')
      .eq('id', payoutId)
      .single();

    if (!payout) {
      return {
        success: false,
        error: 'Payout not found',
      };
    }

    // In a real system, you would:
    // 1. Initiate bank transfer via payment gateway API
    // 2. Update payout status to 'approved' or 'processing'
    // 3. Track transaction reference

    // For simulation, we'll just create a notification
    await supabase.from('notifications').insert({
      user_id: payout.tutor_id,
      type: 'payout_approved',
      data: {
        payout_id: payoutId,
        amount: payout.total_earnings,
        approved_by: adminId,
        approved_at: new Date().toISOString(),
        message: `Your payout request of RM ${payout.total_earnings.toFixed(2)} has been approved and will be processed within 3-5 business days.`,
      },
      is_read: false,
    });

    return {
      success: true,
    };
  } catch (error: any) {
    console.error('Error approving payout:', error);
    return {
      success: false,
      error: error.message || 'Failed to approve payout',
    };
  }
}
