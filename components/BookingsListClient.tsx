'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface Booking {
  id: string;
  student_id: string;
  subject: string;
  status: string;
  duration_minutes: number;
  tutor_earnings: number;
  created_at: string;
  student: {
    full_name: string;
  } | null;
  student_profile: {
    rating_average: number;
    rating_count: number;
  } | null;
}

interface BookingsListClientProps {
  tutorId: string;
  initialBookings: Booking[];
}

export default function BookingsListClient({ 
  tutorId, 
  initialBookings 
}: BookingsListClientProps) {
  const router = useRouter();
  const [bookings, setBookings] = useState<Booking[]>(initialBookings);
  const supabase = createClient();

  const fetchBookings = async () => {
    // First get the bookings
    const { data: bookingsData } = await supabase
      .from('bookings')
      .select('*')
      .eq('tutor_id', tutorId)
      .order('created_at', { ascending: false });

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
      const enrichedBookings = bookingsData.map(booking => ({
        ...booking,
        student: studentProfiles?.find(s => s.id === booking.student_id) || null,
        student_profile: studentRatings?.find(s => s.id === booking.student_id) || null
      }));
      
      setBookings(enrichedBookings);
    } else {
      setBookings([]);
    }
  };

  useEffect(() => {
    // Set up real-time subscription
    const channel = supabase
      .channel('bookings-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'bookings',
          filter: `tutor_id=eq.${tutorId}`,
        },
        (payload) => {
          console.log('Booking change detected:', payload);
          fetchBookings();
          router.refresh();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [tutorId]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Student
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Rating
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Subject
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Status
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Duration
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Earnings
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Created
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {bookings && bookings.length > 0 ? (
            bookings.map((booking) => (
              <tr key={booking.id} className={booking.status === 'pending' ? 'bg-yellow-50' : ''}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {booking.student?.full_name || 'Student'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {booking.student_profile && booking.student_profile.rating_count > 0 ? (
                    <div className="flex items-center gap-1">
                      <span className="text-yellow-500">★</span>
                      <span className="font-semibold text-gray-900">
                        {booking.student_profile.rating_average.toFixed(1)}
                      </span>
                      <span className="text-xs text-gray-400">
                        ({booking.student_profile.rating_count})
                      </span>
                    </div>
                  ) : (
                    <span className="text-xs text-gray-400">No ratings</span>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {booking.subject}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                    booking.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                    booking.status === 'accepted' ? 'bg-blue-100 text-blue-800' :
                    booking.status === 'in_progress' ? 'bg-green-100 text-green-800' :
                    booking.status === 'completed' ? 'bg-gray-100 text-gray-800' :
                    booking.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {booking.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {booking.duration_minutes} min
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  ${booking.tutor_earnings?.toFixed(2)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {new Date(booking.created_at).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <Link
                    href={`/tutor/bookings/${booking.id}`}
                    className="text-blue-600 hover:text-blue-900"
                  >
                    View
                  </Link>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={8} className="px-6 py-4 text-center text-gray-500">
                No bookings yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
