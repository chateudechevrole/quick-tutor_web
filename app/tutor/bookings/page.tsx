import { requireRole } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import BookingsListClient from '@/components/BookingsListClient';

export default async function TutorBookingsPage() {
  await requireRole('tutor');
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  // Get bookings and enrich with student data
  const { data: bookingsData } = await supabase
    .from('bookings')
    .select('*')
    .eq('tutor_id', user.id)
    .order('created_at', { ascending: false });

  let bookings = null;
  if (bookingsData && bookingsData.length > 0) {
    const studentIds = [...new Set(bookingsData.map(b => b.student_id))];
    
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
    bookings = bookingsData.map(booking => ({
      ...booking,
      student: studentProfiles?.find(s => s.id === booking.student_id) || null,
      student_profile: studentRatings?.find(s => s.id === booking.student_id) || null
    }));
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">My Bookings</h1>
      <BookingsListClient tutorId={user.id} initialBookings={bookings || []} />
    </div>
  );
}
