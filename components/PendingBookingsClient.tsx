'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface PendingBooking {
  id: string;
  student_id: string;
  subject: string;
  duration_minutes: number;
  created_at: string;
  student: {
    full_name: string;
  } | null;
  student_profile: {
    rating_average: number;
    rating_count: number;
  } | null;
}

interface PendingBookingsClientProps {
  tutorId: string;
  initialBookings: PendingBooking[];
}

export default function PendingBookingsClient({ 
  tutorId, 
  initialBookings 
}: PendingBookingsClientProps) {
  const router = useRouter();
  const [bookings, setBookings] = useState<PendingBooking[]>(initialBookings);
  const [newBookingAlert, setNewBookingAlert] = useState(false);
  const supabase = createClient();

  // Fetch pending bookings
  const fetchPendingBookings = async () => {
    // First get the bookings
    const { data: bookingsData } = await supabase
      .from('bookings')
      .select('*')
      .eq('tutor_id', tutorId)
      .eq('status', 'pending')
      .order('created_at', { ascending: false })
      .limit(5);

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
      
      // Check if there are new bookings
      if (enrichedBookings.length > bookings.length) {
        setNewBookingAlert(true);
        // Play notification sound or show alert
        if (typeof window !== 'undefined' && 'Notification' in window) {
          if (Notification.permission === 'granted') {
            new Notification('New Booking Request!', {
              body: `You have ${enrichedBookings.length} pending booking request(s)`,
              icon: '/icon.svg'
            });
          }
        }
        // Auto-dismiss alert after 5 seconds
        setTimeout(() => setNewBookingAlert(false), 5000);
      }
      
      setBookings(enrichedBookings);
    } else {
      setBookings([]);
    }
  };

  useEffect(() => {
    // Request notification permission
    if (typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission === 'default') {
        Notification.requestPermission();
      }
    }

    // Set up real-time subscription for new bookings
    const channel = supabase
      .channel('pending-bookings-changes')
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
          // Refresh bookings when any change occurs
          fetchPendingBookings();
          router.refresh(); // Also refresh server components
        }
      )
      .subscribe();

    // Poll for updates every 30 seconds as a fallback
    const interval = setInterval(() => {
      fetchPendingBookings();
    }, 30000);

    return () => {
      supabase.removeChannel(channel);
      clearInterval(interval);
    };
  }, [tutorId, bookings.length]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-gray-900">
          Pending Booking Requests
          {bookings.length > 0 && (
            <span className="ml-2 bg-red-600 text-white text-sm font-bold px-2 py-1 rounded-full">
              {bookings.length}
            </span>
          )}
        </h2>
        {newBookingAlert && (
          <div className="animate-bounce bg-green-500 text-white px-4 py-2 rounded-lg font-semibold">
            🔔 New Booking Request!
          </div>
        )}
      </div>

      {bookings && bookings.length > 0 ? (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <div
              key={booking.id}
              className="border rounded-lg p-4 flex justify-between items-center hover:bg-gray-50 transition-colors animate-fadeIn"
            >
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="font-semibold text-gray-900">
                    {booking.student?.full_name || 'Student'}
                  </h3>
                  {booking.student_profile && booking.student_profile.rating_count > 0 && (
                    <div className="flex items-center gap-1 px-2 py-1 bg-blue-50 rounded">
                      <span className="text-yellow-500 text-sm">★</span>
                      <span className="text-sm font-semibold text-gray-900">
                        {booking.student_profile.rating_average.toFixed(1)}
                      </span>
                      <span className="text-xs text-gray-500">
                        ({booking.student_profile.rating_count})
                      </span>
                    </div>
                  )}
                  <span className="bg-yellow-100 text-yellow-800 text-xs font-semibold px-2 py-1 rounded">
                    NEW
                  </span>
                </div>
                <p className="text-sm text-gray-600">
                  {booking.subject} - {booking.duration_minutes} minutes
                </p>
                <p className="text-xs text-gray-500">
                  {new Date(booking.created_at).toLocaleString()}
                </p>
              </div>
              <Link
                href={`/tutor/bookings/${booking.id}`}
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
              >
                View Details
              </Link>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-gray-600">No pending booking requests.</p>
      )}
    </div>
  );
}
