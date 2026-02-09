'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import OnlineToggle from './OnlineToggle';
import PendingBookingsClient from './PendingBookingsClient';
import Link from 'next/link';

interface TutorProfile {
  id: string;
  is_online: boolean;
}

interface Booking {
  id: string;
  student_id: string;
  tutor_id: string;
  subject: string;
  status: string;
  duration_minutes: number;
  tutor_earnings: number;
  start_time: string | null;
  end_time: string | null;
  created_at: string;
  updated_at: string;
  student: {
    full_name: string;
  } | null;
}

interface PendingBooking extends Booking {
  student_profile: {
    rating_average: number;
    rating_count: number;
  } | null;
}

interface TutorDashboardClientProps {
  tutorId: string;
  tutorProfile: TutorProfile;
  initialPendingBookings: PendingBooking[];
  hasInProgressClass: boolean;
  currentBooking: Booking | null;
}

export default function TutorDashboardClient({
  tutorId,
  tutorProfile,
  initialPendingBookings,
  hasInProgressClass,
  currentBooking
}: TutorDashboardClientProps) {
  const supabase = createClient();
  const [selectedMonth, setSelectedMonth] = useState(new Date());
  const [completedThisMonth, setCompletedThisMonth] = useState(0);
  const [completedToday, setCompletedToday] = useState(0);
  const [earningsThisMonth, setEarningsThisMonth] = useState(0);

  // Calculate stats based on selected month
  const fetchStats = async () => {
    // Get start and end of selected month
    const startOfMonth = new Date(selectedMonth.getFullYear(), selectedMonth.getMonth(), 1);
    const endOfMonth = new Date(selectedMonth.getFullYear(), selectedMonth.getMonth() + 1, 0, 23, 59, 59);
    
    // Get start and end of today
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    // Fetch completed bookings for this month using database-level filtering
    const { data: monthBookings } = await supabase
      .from('bookings')
      .select('tutor_earnings, end_time')
      .eq('tutor_id', tutorId)
      .eq('status', 'completed')
      .gte('end_time', startOfMonth.toISOString())
      .lte('end_time', endOfMonth.toISOString());

    // Fetch completed bookings for today using database-level filtering
    const { data: todayBookings } = await supabase
      .from('bookings')
      .select('id')
      .eq('tutor_id', tutorId)
      .eq('status', 'completed')
      .gte('end_time', startOfToday.toISOString())
      .lte('end_time', endOfToday.toISOString());

    if (monthBookings) {
      setCompletedThisMonth(monthBookings.length);
      // Calculate earnings for the month
      const monthEarnings = monthBookings.reduce((sum, b) => sum + (b.tutor_earnings || 0), 0);
      setEarningsThisMonth(monthEarnings);
    } else {
      setCompletedThisMonth(0);
      setEarningsThisMonth(0);
    }

    if (todayBookings) {
      setCompletedToday(todayBookings.length);
    } else {
      setCompletedToday(0);
    }
  };

  useEffect(() => {
    fetchStats();
  }, [selectedMonth]); // eslint-disable-line react-hooks/exhaustive-deps

  // Format month selector
  const formatMonthYear = (date: Date) => {
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
  };

  const changeMonth = (direction: number) => {
    const newDate = new Date(selectedMonth);
    newDate.setMonth(newDate.getMonth() + direction);
    setSelectedMonth(newDate);
  };

  const isCurrentMonth = () => {
    const now = new Date();
    return selectedMonth.getMonth() === now.getMonth() && 
           selectedMonth.getFullYear() === now.getFullYear();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Dashboard</h1>

      {/* Status Card - Show In Progress if class is active */}
      {hasInProgressClass && currentBooking ? (
        <div className="bg-blue-50 border border-blue-200 rounded-lg shadow p-6 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-blue-900">Class In Progress</h2>
              <p className="text-sm text-blue-700">
                You are currently teaching {currentBooking.student?.full_name || 'a student'}
              </p>
              <p className="text-xs text-blue-600 mt-1">
                Subject: {currentBooking.subject} | Started: {currentBooking.start_time ? new Date(currentBooking.start_time).toLocaleTimeString() : 'N/A'}
              </p>
            </div>
            <Link
              href={`/classroom/${currentBooking.id}`}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
            >
              Go to Classroom
            </Link>
          </div>
        </div>
      ) : null}

      {/* Online Toggle - Disabled when class is in progress */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <OnlineToggle 
          tutorId={tutorId} 
          isOnline={tutorProfile?.is_online || false}
          disabled={hasInProgressClass || false}
        />
      </div>

      {/* Month Selector */}
      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Statistics for:</h2>
          <div className="flex items-center gap-4">
            <button
              onClick={() => changeMonth(-1)}
              className="px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded-lg text-gray-700 font-medium transition-colors"
            >
              ← Previous
            </button>
            <span className="text-lg font-semibold text-gray-900 min-w-[180px] text-center">
              {formatMonthYear(selectedMonth)}
            </span>
            <button
              onClick={() => changeMonth(1)}
              disabled={isCurrentMonth()}
              className={`px-3 py-1 rounded-lg font-medium transition-colors ${
                isCurrentMonth() 
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                  : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
              }`}
            >
              Next →
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-sm font-medium text-gray-500 mb-2">Classes Completed Today</h3>
          <p className="text-3xl font-bold text-gray-900">{completedToday}</p>
          <p className="text-xs text-gray-400 mt-1">
            {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
          </p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-sm font-medium text-gray-500 mb-2">Classes Completed This Month</h3>
          <p className="text-3xl font-bold text-gray-900">{completedThisMonth}</p>
          <p className="text-xs text-gray-400 mt-1">{formatMonthYear(selectedMonth)}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-sm font-medium text-gray-500 mb-2">Total Earnings This Month</h3>
          <p className="text-3xl font-bold text-gray-900">RM{earningsThisMonth.toFixed(2)}</p>
          <p className="text-xs text-gray-400 mt-1">{formatMonthYear(selectedMonth)}</p>
        </div>
        
        {/* Earnings & Payouts Card */}
        <Link href="/tutor/earnings" className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg shadow-lg p-6 hover:shadow-xl transition-all transform hover:scale-105 cursor-pointer">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-white">Earnings & Payouts</h3>
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <p className="text-white text-lg font-medium mb-2">Manage Withdrawals</p>
          <div className="flex items-center text-white text-sm">
            <span>View balance & request payout</span>
            <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </Link>
      </div>

      {/* Pending Bookings - Real-time updates */}
      <PendingBookingsClient tutorId={tutorId} initialBookings={initialPendingBookings || []} />
    </div>
  );
}
