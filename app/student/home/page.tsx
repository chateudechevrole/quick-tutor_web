import { requireRole } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import StudentDashboardClient from './StudentDashboardClient';

export default async function StudentHomePage() {
  await requireRole('student');
  const supabase = await createClient();
  
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return null;

  // 1. Check if student has any active bookings
  const { data: studentBookings } = await supabase
    .from('bookings')
    .select('id')
    .eq('student_id', user.id)
    .in('status', ['pending', 'payment_pending', 'confirmed', 'ongoing']);

  const hasActiveBooking = studentBookings && studentBookings.length > 0;

  // 2. Get busy tutors
  const { data: busyTutorBookings } = await supabase
    .from('bookings')
    .select('tutor_id')
    .in('status', ['pending', 'payment_pending', 'confirmed', 'ongoing']);

  const busyTutorIds = busyTutorBookings?.map(b => b.tutor_id) || [];

  // 3. Get online tutors (available to all students)
  const { data: tutors } = await supabase
    .from('tutor_profiles')
    .select(`
      *,
      profiles:profiles!tutor_profiles_id_fkey (
        id,
        full_name,
        email,
        avatar_url
      )
    `)
    .eq('is_online', true)
    .eq('verification_status', 'approved'); 

  const availableTutors = tutors?.filter(tutor => !busyTutorIds.includes(tutor.id)) || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">English Speaking Practice</h1>
        <Link
          href="/student/virtual-tutor"
          className="px-6 py-2.5 border-2 border-indigo-600 text-indigo-600 font-semibold rounded-lg hover:bg-indigo-50 transition-all duration-200 hover:shadow-md"
        >
          Speak English with Quicky 🤖
        </Link>
      </div>
      
      {hasActiveBooking ? (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-8 text-center mb-8">
          <h2 className="text-2xl font-bold text-yellow-800 mb-4">Active Class in Progress</h2>
          <p className="text-yellow-700 mb-6">
            You currently have an ongoing class or a pending booking. 
            Please complete your current session before booking a new tutor.
          </p>
          <Link 
            href="/student/bookings" 
            className="inline-block bg-yellow-600 text-white font-semibold px-6 py-3 rounded-lg hover:bg-yellow-700 transition-colors"
          >
            View My Bookings
          </Link>
        </div>
      ) : (
        <StudentDashboardClient 
          initialTutors={availableTutors} 
          hasActiveBooking={hasActiveBooking} 
        />
      )}
    </div>
  );
}
