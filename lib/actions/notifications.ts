// Server Actions for Notification Management
'use server';

import { createClient } from '@/lib/supabase/server';

export interface Notification {
  id: string;
  user_id: string;
  type: string;
  data: any;
  is_read: boolean;
  created_at: string;
}

export interface CreateNotificationParams {
  userId: string;
  type: string;
  data: any;
}

export interface CreateNotificationResult {
  success: boolean;
  notificationId?: string;
  error?: string;
}

/**
 * Create a new notification for a user
 */
export async function createNotification(
  params: CreateNotificationParams
): Promise<CreateNotificationResult> {
  try {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from('notifications')
      .insert({
        user_id: params.userId,
        type: params.type,
        data: params.data,
        is_read: false,
      })
      .select()
      .single();

    if (error) throw error;

    return {
      success: true,
      notificationId: data.id,
    };
  } catch (error: any) {
    console.error('Error creating notification:', error);
    return {
      success: false,
      error: error.message || 'Failed to create notification',
    };
  }
}

/**
 * Mark a notification as read
 */
export async function markAsRead(notificationId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const supabase = await createClient();

    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('id', notificationId);

    if (error) throw error;

    return { success: true };
  } catch (error: any) {
    console.error('Error marking notification as read:', error);
    return {
      success: false,
      error: error.message || 'Failed to mark notification as read',
    };
  }
}

/**
 * Mark all notifications as read for a user
 */
export async function markAllAsRead(userId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const supabase = await createClient();

    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('user_id', userId)
      .eq('is_read', false);

    if (error) throw error;

    return { success: true };
  } catch (error: any) {
    console.error('Error marking all notifications as read:', error);
    return {
      success: false,
      error: error.message || 'Failed to mark all notifications as read',
    };
  }
}

/**
 * Delete a notification
 */
export async function deleteNotification(notificationId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const supabase = await createClient();

    const { error } = await supabase
      .from('notifications')
      .delete()
      .eq('id', notificationId);

    if (error) throw error;

    return { success: true };
  } catch (error: any) {
    console.error('Error deleting notification:', error);
    return {
      success: false,
      error: error.message || 'Failed to delete notification',
    };
  }
}

/**
 * Get all notifications for a user
 */
export async function getNotifications(userId: string, limit: number = 20): Promise<Notification[]> {
  try {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;

    return data || [];
  } catch (error) {
    console.error('Error fetching notifications:', error);
    return [];
  }
}

/**
 * Get unread notification count for a user
 */
export async function getUnreadCount(userId: string): Promise<number> {
  try {
    const supabase = await createClient();

    const { count, error } = await supabase
      .from('notifications')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('is_read', false);

    if (error) throw error;

    return count || 0;
  } catch (error) {
    console.error('Error fetching unread count:', error);
    return 0;
  }
}

// ============================================
// Notification Templates
// ============================================

/**
 * Notify student when booking is accepted
 */
export async function notifyBookingAccepted(bookingId: string, studentId: string, tutorName: string) {
  return createNotification({
    userId: studentId,
    type: 'booking_accepted',
    data: {
      booking_id: bookingId,
      tutor_name: tutorName,
      message: `${tutorName} has accepted your booking request`,
    },
  });
}

/**
 * Notify student when booking is rejected
 */
export async function notifyBookingRejected(bookingId: string, studentId: string, tutorName: string) {
  return createNotification({
    userId: studentId,
    type: 'booking_rejected',
    data: {
      booking_id: bookingId,
      tutor_name: tutorName,
      message: `${tutorName} has rejected your booking request`,
    },
  });
}

/**
 * Notify tutor when new booking is created
 */
export async function notifyNewBooking(bookingId: string, tutorId: string, studentName: string) {
  return createNotification({
    userId: tutorId,
    type: 'booking_created',
    data: {
      booking_id: bookingId,
      student_name: studentName,
      message: `New booking request from ${studentName}`,
    },
  });
}

/**
 * Notify both parties when new message is sent
 */
export async function notifyNewMessage(
  bookingId: string,
  recipientId: string,
  senderName: string,
  messagePreview: string
) {
  return createNotification({
    userId: recipientId,
    type: 'new_message',
    data: {
      booking_id: bookingId,
      sender_name: senderName,
      message_preview: messagePreview,
      message: `New message from ${senderName}`,
    },
  });
}

/**
 * Notify student when payment is confirmed
 */
export async function notifyPaymentConfirmed(bookingId: string, studentId: string, amount: number) {
  return createNotification({
    userId: studentId,
    type: 'payment_confirmed',
    data: {
      booking_id: bookingId,
      amount: amount,
      message: `Payment of RM ${amount.toFixed(2)} confirmed`,
    },
  });
}

/**
 * Notify tutor when payout is approved
 */
export async function notifyPayoutApproved(payoutId: string, tutorId: string, amount: number) {
  return createNotification({
    userId: tutorId,
    type: 'payout_approved',
    data: {
      payout_id: payoutId,
      amount: amount,
      message: `Your payout of RM ${amount.toFixed(2)} has been approved`,
    },
  });
}

/**
 * Notify user when they receive a review
 */
export async function notifyReviewReceived(
  reviewId: string,
  userId: string,
  reviewerName: string,
  rating: number
) {
  return createNotification({
    userId: userId,
    type: 'review_received',
    data: {
      review_id: reviewId,
      reviewer_name: reviewerName,
      rating: rating,
      message: `${reviewerName} left you a ${rating}-star review`,
    },
  });
}

/**
 * Notify user when they receive a rating
 */
export async function notifyRatingReceived(
  ratingId: string,
  userId: string,
  raterName: string,
  rating: number
) {
  return createNotification({
    userId: userId,
    type: 'rating_received',
    data: {
      rating_id: ratingId,
      rater_name: raterName,
      rating: rating,
      message: `${raterName} rated you ${rating} stars`,
    },
  });
}

/**
 * Notify admin when report is created
 */
export async function notifyReportCreated(
  reportId: string,
  adminId: string,
  reporterName: string,
  reportedName: string
) {
  return createNotification({
    userId: adminId,
    type: 'report_created',
    data: {
      report_id: reportId,
      reporter_name: reporterName,
      reported_name: reportedName,
      message: `New report: ${reporterName} reported ${reportedName}`,
    },
  });
}

/**
 * Notify all admins about something (bulk notification)
 */
export async function notifyAllAdmins(type: string, data: any) {
  try {
    const supabase = await createClient();

    // Get all admin users
    const { data: admins } = await supabase
      .from('profiles')
      .select('id')
      .eq('role', 'admin');

    if (!admins || admins.length === 0) {
      return { success: false, error: 'No admins found' };
    }

    // Create notifications for all admins
    const notifications = admins.map(admin => ({
      user_id: admin.id,
      type: type,
      data: data,
      is_read: false,
    }));

    const { error } = await supabase
      .from('notifications')
      .insert(notifications);

    if (error) throw error;

    return { success: true };
  } catch (error: any) {
    console.error('Error notifying admins:', error);
    return {
      success: false,
      error: error.message || 'Failed to notify admins',
    };
  }
}
