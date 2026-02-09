import { requireRole } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import EarningsClient from '@/app/tutor/earnings/EarningsClient';

export default async function TutorEarningsPage() {
  await requireRole('tutor');
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  // Calculate available balance from completed bookings
  const { data: completedBookings } = await supabase
    .from('bookings')
    .select('tutor_earnings')
    .eq('tutor_id', user.id)
    .eq('status', 'completed')
    .eq('payment_status', 'paid');

  const totalEarnings = completedBookings?.reduce(
    (sum, booking) => sum + (booking.tutor_earnings || 0), 
    0
  ) || 0;

  // Get all payout requests
  const { data: payouts } = await supabase
    .from('payouts')
    .select('*')
    .eq('tutor_id', user.id)
    .order('created_at', { ascending: false });

  // Calculate total withdrawn/pending
  const totalWithdrawn = payouts
    ?.filter(p => p.status === 'approved' || p.status === 'completed')
    .reduce((sum, p) => sum + p.amount, 0) || 0;

  const pendingWithdrawals = payouts
    ?.filter(p => p.status === 'pending')
    .reduce((sum, p) => sum + p.amount, 0) || 0;

  const availableBalance = totalEarnings - totalWithdrawn - pendingWithdrawals;

  // Get tutor profile for bank details check
  const { data: tutorProfile } = await supabase
    .from('tutor_profiles')
    .select('bank_name, bank_account_number')
    .eq('id', user.id)
    .single();

  const hasBankDetails = !!(tutorProfile?.bank_name && tutorProfile?.bank_account_number);

  return (
    <EarningsClient 
      availableBalance={availableBalance}
      totalEarnings={totalEarnings}
      totalWithdrawn={totalWithdrawn}
      pendingWithdrawals={pendingWithdrawals}
      payouts={payouts || []}
      hasBankDetails={hasBankDetails}
      tutorId={user.id}
    />
  );
}
