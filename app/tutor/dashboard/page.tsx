import { requireRole } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import TutorDashboardClient from '@/components/TutorDashboardClient';
import ReapplyButton from '@/components/ReapplyButton';
import Link from 'next/link';

// Force dynamic rendering to always fetch fresh data
export const dynamic = 'force-dynamic';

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
        <div className="bg-red-50 border border-red-200 rounded-lg p-8">
          <div className="text-center mb-6">
            <svg
              className="mx-auto h-12 w-12 text-red-400 mb-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
            <h1 className="text-2xl font-bold text-red-800 mb-4">Application Rejected</h1>
            <p className="text-red-700 mb-2">
              We&apos;re sorry, but your application to become a tutor has been rejected.
            </p>
            <p className="text-red-600 text-sm mb-6">
              Please contact support for more information about the rejection reason.
            </p>
          </div>

          <div className="border-t border-red-200 pt-6">
            <h2 className="text-lg font-semibold text-red-800 mb-4">Want to try again?</h2>
            <p className="text-red-700 mb-6">
              You can reapply by submitting new verification documents. Make sure all documents are:
            </p>
            <ul className="list-disc list-inside text-red-700 mb-6 space-y-2">
              <li>Clear and readable (not blurry)</li>
              <li>Valid and up-to-date</li>
              <li>In the correct format (PDF, JPG, or PNG)</li>
              <li>Under 10 MB in size</li>
            </ul>
            <ReapplyButton />
          </div>

          <div className="mt-6 pt-6 border-t border-red-200 text-center">
            <p className="text-sm text-red-600 mb-3">Need help?</p>
            <div className="flex justify-center gap-4">
              <Link
                href="/tutor/profile"
                className="text-red-800 underline hover:text-red-900 text-sm"
              >
                View Profile
              </Link>
              <span className="text-red-300">|</span>
              <a
                href="mailto:support@quicktutor.com"
                className="text-red-800 underline hover:text-red-900 text-sm"
              >
                Contact Support
              </a>
            </div>
          </div>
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
