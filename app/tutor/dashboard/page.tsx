import { requireRole } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import TutorDashboardClient from '@/components/TutorDashboardClient';
import Link from 'next/link';

export default async function TutorDashboardPage() {
  await requireRole('tutor');
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  // Get tutor profile
  const { data: tutorProfile } = await supabase
    .from('tutor_profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  // Check verification status
  if (tutorProfile?.verification_status === 'pending') {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-8 text-center">
          <h1 className="text-2xl font-bold text-yellow-800 mb-4">Application Under Review</h1>
          <p className="text-yellow-700 mb-6">
            Thank you for submitting your documents. Our admin team is currently reviewing your application.
            You will be able to access your dashboard and start teaching once your application is approved.
          </p>
          <div className="flex justify-center gap-4">
            <Link href="/tutor/profile" className="text-yellow-800 underline hover:text-yellow-900">
              View Profile
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (tutorProfile?.verification_status === 'rejected') {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-red-50 border border-red-200 rounded-lg p-8 text-center">
          <h1 className="text-2xl font-bold text-red-800 mb-4">Application Rejected</h1>
          <p className="text-red-700 mb-6">
            We&apos;re sorry, but your application to become a tutor has been rejected.
            Please contact support for more information.
          </p>
        </div>
      </div>
    );
  }

  // Get pending bookings - fetch bookings and student profiles separately
  const { data: pendingBookingsData } = await supabase
    .from('bookings')
    .select('*')
    .eq('tutor_id', user.id)
    .eq('status', 'pending')
    .order('created_at', { ascending: false })
    .limit(5);

  // Enrich with student data
  let pendingBookings = null;
  if (pendingBookingsData && pendingBookingsData.length > 0) {
    const studentIds = [...new Set(pendingBookingsData.map(b => b.student_id))];
    
    // Get student profiles
    const { data: studentProfiles } = await supabase
      .from('profiles')
      .select('id, full_name')
      .in('id', studentIds);
    
    // Get student ratings
    const { data: studentRatings } = await supabase
      .from('student_profiles')
      .select('id, rating_average, rating_count')
      .in('id', studentIds);
    
    // Map the data
    pendingBookings = pendingBookingsData.map(booking => ({
      ...booking,
      student: studentProfiles?.find(s => s.id === booking.student_id) || null,
      student_profile: studentRatings?.find(s => s.id === booking.student_id) || null
    }));
  }

  // Check for in-progress bookings
  const { data: inProgressBookings } = await supabase
    .from('bookings')
    .select(`
      *,
      student:profiles!student_id (
        full_name
      )
    `)
    .eq('tutor_id', user.id)
    .eq('status', 'in_progress')
    .order('start_time', { ascending: false })
    .limit(1);

  const hasInProgressClass = !!(inProgressBookings && inProgressBookings.length > 0);
  const currentBooking = hasInProgressClass ? inProgressBookings[0] : null;

  return (
    <TutorDashboardClient
      tutorId={user.id}
      tutorProfile={{
        id: tutorProfile?.id || user.id,
        is_online: tutorProfile?.is_online || false
      }}
      initialPendingBookings={pendingBookings || []}
      hasInProgressClass={hasInProgressClass}
      currentBooking={currentBooking}
    />
  );
}
