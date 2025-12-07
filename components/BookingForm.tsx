'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

const SESSION_TYPE_OPTIONS = [
  'Conversation Practice',
  'Pronunciation',
  'Grammar',
  'Business English',
  'IELTS Prep',
  'MUET Prep'
];

interface BookingFormProps {
  tutorId: string;
  tutorRate: number;
}

export default function BookingForm({ 
  tutorId, 
  tutorRate
}: BookingFormProps) {
  const router = useRouter();
  const [sessionType, setSessionType] = useState('');
  const [gradeLevel, setGradeLevel] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Fixed duration: 25 minutes per English speaking session
  const durationMinutes = 25;

  const calculateCosts = () => {
    // Fixed 25-minute session duration
    const hours = 25 / 60; // 25 minutes = 0.4167 hours
    const totalAmount = tutorRate * hours;
    const platformFee = totalAmount * 0.1; // 10% platform fee
    const tutorEarnings = totalAmount - platformFee;
    return { totalAmount, platformFee, tutorEarnings };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!sessionType || !gradeLevel) {
      setError('Please select a session type and grade level.');
      setLoading(false);
      return;
    }

    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        router.push('/login');
        return;
      }

      const { totalAmount, platformFee, tutorEarnings } = calculateCosts();

      // Create booking
      const { data: booking, error: bookingError } = await supabase
        .from('bookings')
        .insert({
          student_id: user.id,
          tutor_id: tutorId,
          status: 'pending',
          subject: 'English Speaking', // Default for backward compatibility
          session_type: sessionType,
          grade_level: gradeLevel,
          language: 'English',
          duration_minutes: durationMinutes,
          total_amount: totalAmount,
          platform_fee: platformFee,
          tutor_earnings: tutorEarnings,
        })
        .select()
        .single();

      if (bookingError) {
        setError(bookingError.message);
        setLoading(false);
        return;
      }

      // Create notification for tutor
      await supabase.from('notifications').insert({
        user_id: tutorId,
        type: 'booking_request',
        data: {
          booking_id: booking.id,
          student_name: user.email, // You can fetch full name from profile if needed
        },
      });

      // Create system message
      await supabase.from('messages').insert({
        booking_id: booking.id,
        sender_id: null,
        content: `New booking request from student`,
        type: 'system',
      });

      router.push(`/student/bookings/${booking.id}`);
    } catch (err) {
      setError('An unexpected error occurred');
      setLoading(false);
    }
  };

  const { totalAmount, platformFee, tutorEarnings } = calculateCosts();

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      <div>
        <label htmlFor="sessionType" className="block text-sm font-medium text-gray-700 mb-1">
          Session Type *
        </label>
        <select
          id="sessionType"
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          value={sessionType}
          onChange={(e) => setSessionType(e.target.value)}
        >
          <option value="">Select session type...</option>
          {SESSION_TYPE_OPTIONS.map((type) => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="gradeLevel" className="block text-sm font-medium text-gray-700 mb-1">
          Grade Level *
        </label>
        <select
          id="gradeLevel"
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          value={gradeLevel}
          onChange={(e) => setGradeLevel(e.target.value)}
        >
          <option value="">Select a grade level...</option>
          <option value="Primary">Primary</option>
          <option value="Secondary">Secondary</option>
          <option value="MUET">MUET</option>
        </select>
      </div>

      <div>
        <label htmlFor="duration" className="block text-sm font-medium text-gray-700 mb-1">
          Session Duration
        </label>
        <div className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-700">
          25 minutes (Fixed duration for English speaking practice)
        </div>
      </div>

      <div className="bg-gray-50 p-4 rounded-md">
        <div className="flex justify-between mb-2">
          <span className="text-sm text-gray-700">Tutor Rate:</span>
          <span className="text-sm font-medium">RM{tutorEarnings.toFixed(2)}</span>
        </div>
        <div className="flex justify-between mb-2">
          <span className="text-sm text-gray-700">Platform Fee (10%):</span>
          <span className="text-sm font-medium">RM{platformFee.toFixed(2)}</span>
        </div>
        <div className="flex justify-between border-t pt-2">
          <span className="text-sm font-semibold text-gray-900">Total:</span>
          <span className="text-sm font-bold text-gray-900">RM{totalAmount.toFixed(2)}</span>
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors disabled:opacity-50"
      >
        {loading ? 'Processing...' : 'Confirm and Book'}
      </button>
    </form>
  );
}
