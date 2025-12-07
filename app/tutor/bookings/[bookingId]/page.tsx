import { requireRole } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import BookingActions from '@/components/BookingActions';
import StudentRatingForm from '@/components/StudentRatingForm';

export default async function TutorBookingDetailPage({
  params,
}: {
  params: { bookingId: string };
}) {
  await requireRole('tutor');
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const { data: booking } = await supabase
    .from('bookings')
    .select(`
      *,
      student:profiles!bookings_student_id_fkey (
        id,
        full_name,
        email,
        avatar_url
      )
    `)
    .eq('id', params.bookingId)
    .eq('tutor_id', user.id)
    .single();

  if (!booking) {
    notFound();
  }

  // Get student profile with rating statistics
  const { data: studentProfile } = await supabase
    .from('student_profiles')
    .select('rating_average, rating_count')
    .eq('id', booking.student_id)
    .single();

  // Get all past ratings for this student (from all tutors)
  const { data: pastRatings } = await supabase
    .from('student_ratings')
    .select(`
      rating,
      behaviors,
      created_at,
      tutor:profiles!student_ratings_tutor_id_fkey (
        full_name
      )
    `)
    .eq('student_id', booking.student_id)
    .order('created_at', { ascending: false })
    .limit(10);

  // Check if tutor has rated this student
  const { data: existingRating } = await supabase
    .from('student_ratings')
    .select('*')
    .eq('booking_id', params.bookingId)
    .eq('tutor_id', user.id)
    .single();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link
        href="/tutor/bookings"
        className="text-blue-600 hover:text-blue-800 mb-4 inline-block"
      >
        ← Back to bookings
      </Link>

      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Booking Details</h1>

        <div className="space-y-4">
          <div>
            <span className="text-sm font-medium text-gray-700">Student: </span>
            <span className="text-sm text-gray-900">{booking.student?.full_name || 'Student'}</span>
          </div>
          <div>
            <span className="text-sm font-medium text-gray-700">Subject: </span>
            <span className="text-sm text-gray-900">{booking.subject}</span>
          </div>
          <div>
            <span className="text-sm font-medium text-gray-700">Grade Level: </span>
            <span className="text-sm text-gray-900">{booking.grade_level}</span>
          </div>
          <div>
            <span className="text-sm font-medium text-gray-700">Language: </span>
            <span className="text-sm text-gray-900">{booking.language}</span>
          </div>
          <div>
            <span className="text-sm font-medium text-gray-700">Duration: </span>
            <span className="text-sm text-gray-900">{booking.duration_minutes} minutes</span>
          </div>
          <div>
            <span className="text-sm font-medium text-gray-700">Status: </span>
            <span className={`text-sm px-2 py-1 rounded ${
              booking.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
              booking.status === 'accepted' ? 'bg-blue-100 text-blue-800' :
              booking.status === 'in_progress' ? 'bg-green-100 text-green-800' :
              booking.status === 'completed' ? 'bg-gray-100 text-gray-800' :
              booking.status === 'cancelled' ? 'bg-red-100 text-red-800' :
              'bg-gray-100 text-gray-800'
            }`}>
              {booking.status}
            </span>
          </div>
          <div>
            <span className="text-sm font-medium text-gray-700">Your Earnings: </span>
            <span className="text-sm text-gray-900">RM{booking.tutor_earnings?.toFixed(2)}</span>
          </div>
          {booking.start_time && (
            <div>
              <span className="text-sm font-medium text-gray-700">Start Time: </span>
              <span className="text-sm text-gray-900">
                {new Date(booking.start_time).toLocaleString()}
              </span>
            </div>
          )}
          {booking.end_time && (
            <div>
              <span className="text-sm font-medium text-gray-700">End Time: </span>
              <span className="text-sm text-gray-900">
                {new Date(booking.end_time).toLocaleString()}
              </span>
            </div>
          )}
        </div>

        {/* Student Rating & Behavior History (Only visible to tutors) */}
        {studentProfile && (
          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">
              📊 Student Rating & Behavior History
            </h3>
            
            <div className="mb-4">
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold text-blue-600">
                  {studentProfile.rating_average > 0 
                    ? studentProfile.rating_average.toFixed(1) 
                    : 'N/A'}
                </span>
                <span className="text-sm text-gray-600">
                  / 5.0 ({studentProfile.rating_count} {studentProfile.rating_count === 1 ? 'rating' : 'ratings'})
                </span>
              </div>
              {studentProfile.rating_count === 0 && (
                <p className="text-sm text-gray-500 mt-1">
                  This student hasn't been rated yet.
                </p>
              )}
            </div>

            {pastRatings && pastRatings.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold text-gray-700 mb-2">
                  Past Ratings from Other Tutors:
                </h4>
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {pastRatings.map((rating: any, index: number) => (
                    <div key={index} className="bg-white p-3 rounded border border-gray-200">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-yellow-500 font-semibold">
                            {'★'.repeat(rating.rating)}{'☆'.repeat(5 - rating.rating)}
                          </span>
                          <span className="text-sm text-gray-600">
                            ({rating.rating}/5)
                          </span>
                        </div>
                        <span className="text-xs text-gray-500">
                          {new Date(rating.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      
                      {rating.behaviors && rating.behaviors.length > 0 && (
                        <div className="mt-2">
                          <p className="text-xs font-medium text-gray-600 mb-1">Behaviors:</p>
                          <div className="flex flex-wrap gap-1">
                            {rating.behaviors.map((behavior: string, idx: number) => {
                              const isPositive = [
                                'punctual', 'respectful', 'engaged', 'prepared', 
                                'communicative', 'cooperative', 'attentive'
                              ].includes(behavior);
                              
                              return (
                                <span
                                  key={idx}
                                  className={`text-xs px-2 py-1 rounded ${
                                    isPositive
                                      ? 'bg-green-100 text-green-800'
                                      : 'bg-orange-100 text-orange-800'
                                  }`}
                                >
                                  {behavior}
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      )}
                      
                      {rating.tutor?.full_name && (
                        <p className="text-xs text-gray-500 mt-2">
                          Rated by: {rating.tutor.full_name}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        <div className="mt-6">
          <BookingActions booking={booking} userRole="tutor" />
        </div>

        {booking.status === 'completed' && !existingRating && (
          <div className="mt-6">
            <StudentRatingForm bookingId={params.bookingId} studentId={booking.student_id} />
          </div>
        )}
      </div>
    </div>
  );
}

