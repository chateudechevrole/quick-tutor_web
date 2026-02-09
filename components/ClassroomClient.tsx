'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import Link from 'next/link';
import StudentRatingForm from './StudentRatingForm';
import ReportModal from './ReportModal';
import {
  LiveKitRoom,
  RoomAudioRenderer,
  useLocalParticipant,
  useTracks,
} from '@livekit/components-react';
import { Track } from 'livekit-client';
import '@livekit/components-styles';
import { updateStudentProgress } from '@/lib/actions/gamification';
import { Badge } from '@/lib/gamification';

interface ClassroomClientProps {
  booking: any;
  messages: any[];
  currentUserId: string;
  userRole: 'student' | 'tutor' | 'admin';
  existingStudentRating?: any;
  existingReview?: any;
}

// Bad words list for safety detection
const BAD_WORDS = [
  'stupid', 'idiot', 'shut up', 'hate', 'fuck', 'shit', 'damn',
  'bitch', 'ass', 'dumb', 'loser', 'ugly', 'kill', 'die'
];

export default function ClassroomClient({
  booking: initialBooking,
  messages: initialMessages,
  currentUserId,
  userRole,
  existingStudentRating,
  existingReview,
}: ClassroomClientProps) {
  const router = useRouter();
  const [booking, setBooking] = useState(initialBooking);
  const [messages, setMessages] = useState(initialMessages);
  const [messageInput, setMessageInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);
  const [timerExpired, setTimerExpired] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // LiveKit audio call states
  const [livekitToken, setLivekitToken] = useState<string | null>(null);
  const [livekitUrl, setLivekitUrl] = useState<string | null>(null);
  const [isCallInitiated, setIsCallInitiated] = useState(false);
  const [showWarning5Min, setShowWarning5Min] = useState(false);
  const [safetyAlertData, setSafetyAlertData] = useState<{ word: string; role: string } | null>(null);
  
  // Speech recognition for safety
  const recognitionRef = useRef<any>(null);
  const [isListening, setIsListening] = useState(false);

  // Gamification - New badges modal
  const [newBadges, setNewBadges] = useState<Badge[]>([]);
  const [showBadgeModal, setShowBadgeModal] = useState(false);

  const supabase = createClient();

  const callStatus = booking.call_status || 'not_started';
  const isTutor = userRole === 'tutor';
  const isStudent = userRole === 'student';

  // Calculate time remaining and check if timer expired
  useEffect(() => {
    if (booking.status === 'in_progress' && booking.start_time && booking.duration_minutes) {
      const startTime = new Date(booking.start_time).getTime();
      const durationMs = booking.duration_minutes * 60 * 1000;
      const endTime = startTime + durationMs;
      
      const updateTimer = () => {
        const now = Date.now();
        const remaining = Math.max(0, Math.floor((endTime - now) / 1000));
        setTimeRemaining(remaining);
        
        // 5-minute warning
        if (remaining === 300 && !showWarning5Min) {
          setShowWarning5Min(true);
          alert('⚠️ 5 minutes remaining! The class will automatically end when the timer reaches 0.');
        }
        
        if (remaining === 0) {
          setTimerExpired(true);
        } else {
          setTimerExpired(false);
        }
      };

      updateTimer();
      const interval = setInterval(updateTimer, 1000);
      return () => clearInterval(interval);
    }
  }, [booking, showWarning5Min]);

  // Auto-end class when timer expires
  useEffect(() => {
    if (timerExpired && booking.status === 'in_progress' && isTutor) {
      // Auto-end the class
      handleEndClass(true); // pass true for auto-end
    }
  }, [timerExpired, booking.status, isTutor]);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Subscribe to booking changes
  useEffect(() => {
    const channel = supabase
      .channel(`booking-updates:${booking.id}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'bookings',
          filter: `id=eq.${booking.id}`,
        },
        (payload) => {
          setBooking((prev: any) => ({ ...prev, ...payload.new }));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [booking.id]);

  // Subscribe to new messages
  useEffect(() => {
    const channel = supabase
      .channel(`booking:${booking.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `booking_id=eq.${booking.id}`,
        },
        (payload) => {
          supabase
            .from('messages')
            .select(`
              *,
              sender:profiles!messages_sender_id_fkey (
                id,
                full_name
              )
            `)
            .eq('id', payload.new.id)
            .single()
            .then(({ data }) => {
              if (data) {
                setMessages((prev: any) => [...prev, data]);
              }
            });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [booking.id]);

  // Speech recognition for safety detection
  useEffect(() => {
    if (callStatus === 'connected' && typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onresult = (event: any) => {
          const transcript = Array.from(event.results)
            .map((result: any) => result[0].transcript)
            .join(' ')
            .toLowerCase();

          // Check for bad words
          for (const badWord of BAD_WORDS) {
            if (transcript.includes(badWord)) {
              console.log('Inappropriate word detected:', badWord);
              // Determine who said it (simplified: we assume the other person)
              const suspectedRole = isTutor ? 'tutor' : 'student';
              setSafetyAlertData({ word: badWord, role: suspectedRole });
              break;
            }
          }
        };

        recognition.onerror = (event: any) => {
          console.error('Speech recognition error:', event.error);
        };

        try {
          recognition.start();
          setIsListening(true);
          recognitionRef.current = recognition;
        } catch (error) {
          console.error('Failed to start speech recognition:', error);
        }

        return () => {
          if (recognitionRef.current) {
            try {
              recognitionRef.current.stop();
            } catch (e) {
              console.error('Error stopping recognition:', e);
            }
          }
        };
      }
    }
  }, [callStatus, isTutor]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim() || loading) return;

    setLoading(true);
    try {
      const { error } = await supabase.from('messages').insert({
        booking_id: booking.id,
        sender_id: currentUserId,
        content: messageInput.trim(),
        type: 'user',
      });

      if (!error) {
        setMessageInput('');
      }
    } catch (err) {
      console.error('Error sending message:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStartClass = async () => {
    setLoading(true);
    try {
      // Update booking status to in_progress
      const { error } = await supabase
        .from('bookings')
        .update({
          status: 'in_progress',
          start_time: new Date().toISOString(),
          call_status: 'calling',
          call_started_by: currentUserId,
          call_started_at: new Date().toISOString(),
        })
        .eq('id', booking.id);

      if (!error) {
        setBooking((prev: any) => ({
          ...prev,
          status: 'in_progress',
          start_time: new Date().toISOString(),
          call_status: 'calling',
          call_started_by: currentUserId,
          call_started_at: new Date().toISOString(),
        }));
        
        // Automatically start audio call
        await startAudioCallConnection();
        router.refresh();
      }
    } catch (err) {
      console.error('Error starting class:', err);
    } finally {
      setLoading(false);
    }
  };

  // Helper function to establish audio call connection
  const startAudioCallConnection = async () => {
    try {
      // Get LiveKit token
      const roomName = `booking-${booking.id}`;
      const participantName = booking.tutor?.full_name || 'Tutor';
      
      const response = await fetch('/api/livekit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomName,
          participantName,
          participantId: currentUserId,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get LiveKit token');
      }

      const { token, wsUrl } = await response.json();
      setLivekitToken(token);
      setLivekitUrl(wsUrl);
      setIsCallInitiated(true);

      // Update booking to "connected" after a short delay (simulating connection)
      setTimeout(async () => {
        await supabase
          .from('bookings')
          .update({ call_status: 'connected' })
          .eq('id', booking.id);
      }, 2000);

    } catch (err) {
      console.error('Error starting audio call:', err);
      alert('Failed to start audio call. Please try again.');
    }
  };

  // Start Audio Call (Tutor only)
  const handleStartAudioCall = async () => {
    if (!isTutor) return;
    
    setLoading(true);
    try {
      // Update booking to "calling" status
      const { error: updateError } = await supabase
        .from('bookings')
        .update({
          call_status: 'calling',
          call_started_by: currentUserId,
          call_started_at: new Date().toISOString(),
        })
        .eq('id', booking.id);

      if (updateError) {
        console.error('Error updating call status:', updateError);
        alert('Failed to start audio call');
        setLoading(false);
        return;
      }

      // Get LiveKit token
      const roomName = `booking-${booking.id}`;
      const participantName = booking.tutor?.full_name || 'Tutor';
      
      const response = await fetch('/api/livekit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomName,
          participantName,
          participantId: currentUserId,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get LiveKit token');
      }

      const { token, wsUrl } = await response.json();
      setLivekitToken(token);
      setLivekitUrl(wsUrl);
      setIsCallInitiated(true);

      // Update booking to "connected" after a short delay (simulating connection)
      setTimeout(async () => {
        await supabase
          .from('bookings')
          .update({ call_status: 'connected' })
          .eq('id', booking.id);
      }, 2000);

    } catch (err) {
      console.error('Error starting audio call:', err);
      alert('Failed to start audio call. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Join Audio Call (Student - auto-join when tutor initiates)
  const handleJoinAudioCall = async () => {
    if (!isStudent) return;
    
    setLoading(true);
    try {
      // Get LiveKit token
      const roomName = `booking-${booking.id}`;
      const participantName = booking.student?.full_name || 'Student';
      
      const response = await fetch('/api/livekit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomName,
          participantName,
          participantId: currentUserId,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get LiveKit token');
      }

      const { token, wsUrl } = await response.json();
      setLivekitToken(token);
      setLivekitUrl(wsUrl);
      setIsCallInitiated(true);

      // Update booking to "connected"
      await supabase
        .from('bookings')
        .update({ call_status: 'connected' })
        .eq('id', booking.id);

    } catch (err) {
      console.error('Error joining audio call:', err);
      alert('Failed to join audio call. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // End Audio Call (with report option for student)
  const handleEndAudioCall = async (withReport: boolean = false) => {
    try {
      await supabase
        .from('bookings')
        .update({
          call_status: 'ended',
          call_ended_at: new Date().toISOString(),
          call_ended_reason: withReport ? 'inappropriate_content' : 'student_early_end',
        })
        .eq('id', booking.id);

      setLivekitToken(null);
      setIsCallInitiated(false);
      
      if (withReport) {
        setReportModalOpen(true);
      }

      // If student ends early, tutor still gets full payment (no additional logic needed here)
      // The payment was already processed when the booking was created/confirmed
    } catch (err) {
      console.error('Error ending audio call:', err);
    }
  };

  const handleRequestEarlyEnd = async () => {
    if (!confirm('Request to end class early? The tutor will need to approve.')) {
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase
        .from('bookings')
        .update({
          early_end_requested: true,
          early_end_requested_at: new Date().toISOString(),
        })
        .eq('id', booking.id)
        .eq('student_id', currentUserId);

      if (!error) {
        setBooking((prev: any) => ({
          ...prev,
          early_end_requested: true,
          early_end_requested_at: new Date().toISOString(),
        }));

        await supabase.from('messages').insert({
          booking_id: booking.id,
          sender_id: null,
          content: 'Student has requested to end the class early. Tutor will still receive full payment.',
          type: 'system',
        });

        router.refresh();
      }
    } catch (err) {
      console.error('Error requesting early end:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveEarlyEnd = async () => {
    setLoading(true);
    try {
      const { error } = await supabase
        .from('bookings')
        .update({
          early_end_approved: true,
        })
        .eq('id', booking.id);

      if (!error) {
        setBooking((prev: any) => ({
          ...prev,
          early_end_approved: true,
        }));

        await supabase.from('messages').insert({
          booking_id: booking.id,
          sender_id: null,
          content: 'Tutor has approved the early end request. Class can now be ended. Tutor will receive full payment.',
          type: 'system',
        });

        router.refresh();
      }
    } catch (err) {
      console.error('Error approving early end:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRejectEarlyEnd = async () => {
    setLoading(true);
    try {
      const { error } = await supabase
        .from('bookings')
        .update({
          early_end_requested: false,
          early_end_approved: false,
          early_end_requested_at: null,
        })
        .eq('id', booking.id);

      if (!error) {
        setBooking((prev: any) => ({
          ...prev,
          early_end_requested: false,
          early_end_approved: false,
          early_end_requested_at: null,
        }));

        await supabase.from('messages').insert({
          booking_id: booking.id,
          sender_id: null,
          content: 'Tutor has rejected the early end request. Class will continue.',
          type: 'system',
        });

        router.refresh();
      }
    } catch (err) {
      console.error('Error rejecting early end:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleEndClass = async (autoEnd: boolean = false) => {
    // Tutors can only end if timer expired OR student requested and tutor approved
    if (isTutor) {
      const canEnd = timerExpired || (booking.early_end_requested && booking.early_end_approved);
      
      if (!canEnd) {
        alert('You can only end the class when the timer expires or after approving a student\'s early end request.');
        return;
      }
    }

    // Skip confirmation if timer expired (auto-end) or auto-end flag is set
    if (!autoEnd && !timerExpired && !confirm('Are you sure you want to end the class?')) {
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase
        .from('bookings')
        .update({
          status: 'completed',
          end_time: new Date().toISOString(),
          early_end_requested: false,
          early_end_approved: false,
          call_status: 'ended',
          call_ended_at: new Date().toISOString(),
          call_ended_reason: autoEnd ? 'timer_expired' : 'manual_end',
        })
        .eq('id', booking.id);

      if (!error) {
        setBooking((prev: any) => ({
          ...prev,
          status: 'completed',
          end_time: new Date().toISOString(),
          early_end_requested: false,
          early_end_approved: false,
        }));
        
        await supabase.from('messages').insert({
          booking_id: booking.id,
          sender_id: null,
          content: autoEnd ? 'Class has ended automatically (timer expired).' : 'Class has ended.',
          type: 'system',
        });

        // End audio call if active
        setLivekitToken(null);
        setIsCallInitiated(false);

        // ===== GAMIFICATION INTEGRATION =====
        // Update student progress and check for new badges
        // Only update for the student role
        const studentId = booking.student_id || booking.student?.id;
        const durationMinutes = booking.duration_minutes || 0;
        
        if (studentId && durationMinutes > 0) {
          try {
            const progressResult = await updateStudentProgress(studentId, durationMinutes);
            
            if (progressResult.success && progressResult.newBadges.length > 0) {
              // Store new badges and show celebration modal
              setNewBadges(progressResult.newBadges);
              setShowBadgeModal(true);
            }
          } catch (progressError) {
            console.error('Error updating student progress:', progressError);
            // Don't block the class ending if gamification update fails
          }
        }
        // ===== END GAMIFICATION INTEGRATION =====

        router.refresh();
      }
    } catch (err) {
      console.error('Error ending class:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelClass = async () => {
    if (!confirm('Are you sure you want to cancel this class?')) {
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase
        .from('bookings')
        .update({ status: 'cancelled' })
        .eq('id', booking.id)
        .eq('student_id', currentUserId);

      if (!error) {
        router.push(`/student/bookings/${booking.id}`);
      }
    } catch (err) {
      console.error('Error cancelling class:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const otherUser = userRole === 'student' ? booking.tutor : booking.student;
  const canTutorEnd = timerExpired || (booking.early_end_requested && booking.early_end_approved);

  // Safety Alert Modal Component
  const SafetyAlertModal = () => {
    if (!safetyAlertData) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 max-w-md mx-4 shadow-xl">
          <div className="text-center mb-4">
            <div className="text-5xl mb-2">⚠️</div>
            <h2 className="text-2xl font-bold text-red-600 mb-2">Safety Alert</h2>
            <p className="text-gray-700">
              Inappropriate language has been detected in this conversation.
            </p>
            <p className="text-sm text-gray-600 mt-2">
              Detected word: "<span className="font-semibold">{safetyAlertData.word}</span>"
            </p>
          </div>
          <p className="text-gray-600 mb-6 text-center">
            Would you like to end the call and report this incident?
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => {
                handleEndAudioCall(true); // End with report
                setSafetyAlertData(null);
              }}
              className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
            >
              End Call & Report
            </button>
            <button
              onClick={() => setSafetyAlertData(null)}
              className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold py-3 px-4 rounded-lg transition-colors"
            >
              Ignore
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-white rounded-lg shadow">
        {/* Header */}
        <div className="border-b p-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Class with {otherUser?.full_name || 'User'}
              </h1>
              <p className="text-sm text-gray-600">
                Subject: {booking.subject} | Status: {booking.status}
              </p>
              {/* Audio Call Status Indicator */}
              {callStatus === 'calling' && (
                <div className="mt-2 flex items-center text-yellow-600">
                  <span className="animate-pulse mr-2">📞</span>
                  <span className="font-semibold">Calling...</span>
                </div>
              )}
              {callStatus === 'connected' && (
                <div className="mt-2 flex items-center text-green-600">
                  <span className="mr-2">🔊</span>
                  <span className="font-semibold">Audio Call Active</span>
                  {isListening && <span className="ml-2 text-xs">(Safety monitoring active)</span>}
                </div>
              )}
            </div>
            <Link
              href={userRole === 'student' ? '/student/bookings' : '/tutor/bookings'}
              className="text-blue-600 hover:text-blue-800"
            >
              ← Back
            </Link>
          </div>

          {/* Timer */}
          {booking.status === 'in_progress' && timeRemaining !== null && (
            <div className="mt-4 flex justify-between items-center">
              <div className={`p-3 rounded flex-1 mr-4 ${timerExpired ? 'bg-green-50' : 'bg-blue-50'}`}>
                <p className={`text-sm font-medium ${timerExpired ? 'text-green-900' : 'text-blue-900'}`}>
                  Time Remaining: {formatTime(timeRemaining)}
                  {timerExpired && ' (Timer Expired - Class will auto-end)'}
                </p>
              </div>
              {userRole === 'student' && (
                <button
                  onClick={() => setReportModalOpen(true)}
                  className="text-sm text-red-600 hover:text-red-800 underline"
                >
                  Report Tutor
                </button>
              )}
              {userRole === 'tutor' && (
                <button
                  onClick={() => setReportModalOpen(true)}
                  className="text-sm text-red-600 hover:text-red-800 underline"
                >
                  Report Student
                </button>
              )}
            </div>
          )}

          {/* Early End Request Status */}
          {booking.status === 'in_progress' && booking.early_end_requested && (
            <div className="mt-4">
              <div className={`p-3 rounded ${
                booking.early_end_approved 
                  ? 'bg-green-50 border border-green-200' 
                  : 'bg-yellow-50 border border-yellow-200'
              }`}>
                <p className={`text-sm font-medium ${
                  booking.early_end_approved ? 'text-green-900' : 'text-yellow-900'
                }`}>
                  {userRole === 'student' 
                    ? booking.early_end_approved 
                      ? 'Tutor has approved your early end request. Tutor will still receive full payment.'
                      : 'You have requested to end the class early. Waiting for tutor approval... (Tutor will still receive full payment)'
                    : booking.early_end_approved
                      ? 'You have approved the student\'s early end request. You will receive full payment.'
                      : 'Student has requested to end the class early. You will still receive full payment if you approve.'
                  }
                </p>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="mt-4 flex gap-4 flex-wrap">
            {/* Tutor: Start Class (automatically starts audio call) */}
            {booking.status === 'accepted' && userRole === 'tutor' && (
              <button
                onClick={handleStartClass}
                disabled={loading}
                className="bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors disabled:opacity-50"
              >
                📞 Start Class & Audio Call
              </button>
            )}

            {/* Student: Join Audio Call (if tutor is calling) */}
            {booking.status === 'in_progress' && 
             userRole === 'student' && 
             callStatus === 'calling' && 
             !isCallInitiated && (
              <button
                onClick={handleJoinAudioCall}
                disabled={loading}
                className="bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors disabled:opacity-50 animate-pulse"
              >
                📞 Join Audio Call
              </button>
            )}

            {/* Students can request early end */}
            {booking.status === 'in_progress' && 
             userRole === 'student' && 
             !booking.early_end_requested && 
             !timerExpired && (
              <button
                onClick={handleRequestEarlyEnd}
                disabled={loading}
                className="bg-orange-600 hover:bg-orange-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors disabled:opacity-50"
              >
                Request to End Class Early
              </button>
            )}

            {/* Tutors can approve/reject early end request */}
            {booking.status === 'in_progress' && 
             userRole === 'tutor' && 
             booking.early_end_requested && 
             !booking.early_end_approved && (
              <>
                <button
                  onClick={handleApproveEarlyEnd}
                  disabled={loading}
                  className="bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors disabled:opacity-50"
                >
                  Approve Early End (Full Payment)
                </button>
                <button
                  onClick={handleRejectEarlyEnd}
                  disabled={loading}
                  className="bg-gray-600 hover:bg-gray-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors disabled:opacity-50"
                >
                  Reject Request
                </button>
              </>
            )}

            {/* Only tutors can end the class (when timer expired or approved) */}
            {booking.status === 'in_progress' && 
             userRole === 'tutor' && 
             canTutorEnd && (
              <button
                onClick={() => handleEndClass(false)}
                disabled={loading}
                className="bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors disabled:opacity-50"
              >
                End Class Now
              </button>
            )}
          </div>
        </div>

        {/* LiveKit Audio Room */}
        {isCallInitiated && livekitToken && livekitUrl && (
          <div className="border-b p-4 bg-blue-50">
            <div className="flex items-center justify-center">
              <LiveKitRoom
                token={livekitToken}
                serverUrl={livekitUrl}
                connect={true}
                audio={true}
                video={false}
                onDisconnected={() => {
                  setIsCallInitiated(false);
                  setLivekitToken(null);
                }}
                className="flex items-center gap-4"
              >
                <div className="flex items-center gap-3">
                  <div className="animate-pulse">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  </div>
                  <span className="text-sm font-semibold text-gray-700">
                    Connected to Audio Call
                  </span>
                </div>
                <RoomAudioRenderer />
              </LiveKitRoom>
            </div>
          </div>
        )}

        {/* Messages */}
        <div className="h-96 overflow-y-auto p-4 space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${
                message.sender_id === currentUserId ? 'justify-end' : 'justify-start'
              }`}
            >
              <div
                className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                  message.type === 'system'
                    ? 'bg-gray-100 text-gray-700 mx-auto text-center'
                    : message.sender_id === currentUserId
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 text-gray-900'
                }`}
              >
                {message.type === 'user' && (
                  <p className="text-xs font-semibold mb-1">
                    {message.sender?.full_name || 'Unknown'}
                  </p>
                )}
                <p>{message.content}</p>
                <p className="text-xs mt-1 opacity-70">
                  {new Date(message.created_at).toLocaleTimeString()}
                </p>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Message Input */}
        {booking.status !== 'completed' && booking.status !== 'cancelled' && (
          <div className="border-t p-4">
            <form onSubmit={handleSendMessage} className="flex gap-2">
              <input
                type="text"
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                disabled={loading}
              />
              <button
                type="submit"
                disabled={loading || !messageInput.trim()}
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors disabled:opacity-50"
              >
                Send
              </button>
            </form>
          </div>
        )}

        {booking.status === 'completed' && userRole === 'student' && !existingReview && (
          <div className="border-t p-4 bg-green-50">
            <p className="text-green-800 mb-2">Class has ended.</p>
            <Link
              href={`/student/bookings/${booking.id}/review`}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors inline-block"
            >
              Rate this Tutor
            </Link>
          </div>
        )}

        {booking.status === 'completed' && userRole === 'student' && existingReview && (
          <div className="border-t p-4 bg-green-50">
            <p className="text-green-800 mb-2">Class has ended.</p>
            <p className="text-sm text-green-700">
              You have already rated this tutor ({existingReview.rating} stars).
            </p>
          </div>
        )}

        {booking.status === 'completed' && userRole === 'tutor' && !existingStudentRating && (
          <div className="border-t p-4 bg-green-50">
            <StudentRatingForm 
              bookingId={booking.id} 
              studentId={booking.student_id || booking.student?.id} 
            />
          </div>
        )}

        {booking.status === 'completed' && userRole === 'tutor' && existingStudentRating && (
          <div className="border-t p-4 bg-green-50">
            <p className="text-green-800 mb-2">Class has ended.</p>
            <p className="text-sm text-green-700">
              You have rated this student ({existingStudentRating.rating} stars).
            </p>
          </div>
        )}
      </div>

      {/* Safety Alert Modal */}
      <SafetyAlertModal />

      {/* Report Modal */}
      <ReportModal
        isOpen={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        bookingId={booking.id}
        studentId={booking.student_id || booking.student?.id}
        tutorId={booking.tutor_id || booking.tutor?.id}
        reporterRole={userRole as 'student' | 'tutor'}
      />

      {/* Badge Celebration Modal */}
      {showBadgeModal && newBadges.length > 0 && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-8 max-w-md w-full shadow-2xl animate-bounce-in">
            <div className="text-center">
              <div className="text-6xl mb-4 animate-bounce">🎉</div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">
                New Badge{newBadges.length > 1 ? 's' : ''} Unlocked!
              </h2>
              <p className="text-gray-600 mb-6">
                Congratulations on your achievement!
              </p>

              <div className="space-y-4 mb-6">
                {newBadges.map((badge) => (
                  <div
                    key={badge.id}
                    className={`${badge.color} text-white rounded-lg p-4 shadow-lg transform hover:scale-105 transition-transform`}
                  >
                    <div className="text-5xl mb-2">{badge.icon}</div>
                    <h3 className="text-xl font-bold mb-1">{badge.name}</h3>
                    <p className="text-sm opacity-90">{badge.description}</p>
                  </div>
                ))}
              </div>

              <button
                onClick={() => {
                  setShowBadgeModal(false);
                  setNewBadges([]);
                }}
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-8 rounded-lg transition-colors w-full"
              >
                Awesome! 🚀
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
