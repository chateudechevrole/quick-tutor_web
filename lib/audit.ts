// Audit Logging Utility for Security Tracking
// This module provides functions to log all security-critical actions

import { createClient } from '@/lib/supabase/server';

export interface AuditLogParams {
  userId: string | null;
  action: string;
  resourceType?: string;
  resourceId?: string;
  ipAddress?: string;
  userAgent?: string;
  metadata?: Record<string, any>;
}

export interface AuditLogResult {
  success: boolean;
  logId?: string;
  error?: string;
}

/**
 * Log a user action to the audit_logs table
 * @param params - Audit log parameters
 * @returns Result with success status and log ID
 */
export async function logAuditAction(params: AuditLogParams): Promise<AuditLogResult> {
  try {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from('audit_logs')
      .insert({
        user_id: params.userId,
        action: params.action,
        resource_type: params.resourceType || null,
        resource_id: params.resourceId || null,
        ip_address: params.ipAddress || null,
        user_agent: params.userAgent || null,
        metadata: params.metadata || {},
      })
      .select()
      .single();

    if (error) throw error;

    return {
      success: true,
      logId: data.id,
    };
  } catch (error: any) {
    console.error('Error logging audit action:', error);
    return {
      success: false,
      error: error.message || 'Failed to log audit action',
    };
  }
}

// ============================================
// Predefined Audit Actions
// ============================================

/**
 * Log user login
 */
export async function logLogin(userId: string, ipAddress?: string, userAgent?: string) {
  return logAuditAction({
    userId,
    action: 'user_login',
    resourceType: 'auth',
    ipAddress,
    userAgent,
    metadata: {
      timestamp: new Date().toISOString(),
    },
  });
}

/**
 * Log user logout
 */
export async function logLogout(userId: string, ipAddress?: string) {
  return logAuditAction({
    userId,
    action: 'user_logout',
    resourceType: 'auth',
    ipAddress,
    metadata: {
      timestamp: new Date().toISOString(),
    },
  });
}

/**
 * Log booking creation
 */
export async function logBookingCreated(
  userId: string,
  bookingId: string,
  tutorId: string,
  amount: number
) {
  return logAuditAction({
    userId,
    action: 'booking_created',
    resourceType: 'booking',
    resourceId: bookingId,
    metadata: {
      tutor_id: tutorId,
      total_amount: amount,
      created_at: new Date().toISOString(),
    },
  });
}

/**
 * Log booking status change
 */
export async function logBookingStatusChanged(
  userId: string,
  bookingId: string,
  oldStatus: string,
  newStatus: string
) {
  return logAuditAction({
    userId,
    action: 'booking_status_changed',
    resourceType: 'booking',
    resourceId: bookingId,
    metadata: {
      old_status: oldStatus,
      new_status: newStatus,
      changed_at: new Date().toISOString(),
    },
  });
}

/**
 * Log payment made
 */
export async function logPaymentMade(
  userId: string,
  bookingId: string,
  amount: number,
  paymentMethod: string
) {
  return logAuditAction({
    userId,
    action: 'payment_made',
    resourceType: 'payment',
    resourceId: bookingId,
    metadata: {
      amount: amount,
      payment_method: paymentMethod,
      payment_at: new Date().toISOString(),
    },
  });
}

/**
 * Log payout request
 */
export async function logPayoutRequested(
  userId: string,
  payoutId: string,
  amount: number,
  bankName: string
) {
  return logAuditAction({
    userId,
    action: 'payout_requested',
    resourceType: 'payout',
    resourceId: payoutId,
    metadata: {
      amount: amount,
      bank_name: bankName,
      requested_at: new Date().toISOString(),
    },
  });
}

/**
 * Log payout approval
 */
export async function logPayoutApproved(
  adminId: string,
  payoutId: string,
  tutorId: string,
  amount: number
) {
  return logAuditAction({
    userId: adminId,
    action: 'payout_approved',
    resourceType: 'payout',
    resourceId: payoutId,
    metadata: {
      tutor_id: tutorId,
      amount: amount,
      approved_at: new Date().toISOString(),
    },
  });
}

/**
 * Log profile update
 */
export async function logProfileUpdated(
  userId: string,
  updatedFields: string[]
) {
  return logAuditAction({
    userId,
    action: 'profile_updated',
    resourceType: 'profile',
    resourceId: userId,
    metadata: {
      updated_fields: updatedFields,
      updated_at: new Date().toISOString(),
    },
  });
}

/**
 * Log subscription created
 */
export async function logSubscriptionCreated(
  userId: string,
  subscriptionId: string,
  planType: string,
  amount: number
) {
  return logAuditAction({
    userId,
    action: 'subscription_created',
    resourceType: 'subscription',
    resourceId: subscriptionId,
    metadata: {
      plan_type: planType,
      amount: amount,
      created_at: new Date().toISOString(),
    },
  });
}

/**
 * Log report submission
 */
export async function logReportCreated(
  reporterId: string,
  reportId: string,
  reportedUserId: string,
  reason: string
) {
  return logAuditAction({
    userId: reporterId,
    action: 'report_created',
    resourceType: 'report',
    resourceId: reportId,
    metadata: {
      reported_user_id: reportedUserId,
      reason: reason,
      created_at: new Date().toISOString(),
    },
  });
}

/**
 * Log admin action
 */
export async function logAdminAction(
  adminId: string,
  action: string,
  targetUserId?: string,
  details?: Record<string, any>
) {
  return logAuditAction({
    userId: adminId,
    action: `admin_${action}`,
    resourceType: 'admin',
    resourceId: targetUserId,
    metadata: {
      ...details,
      performed_at: new Date().toISOString(),
    },
  });
}

/**
 * Log account deletion
 */
export async function logAccountDeleted(userId: string, reason?: string) {
  return logAuditAction({
    userId,
    action: 'account_deleted',
    resourceType: 'profile',
    resourceId: userId,
    metadata: {
      reason: reason || 'User initiated',
      deleted_at: new Date().toISOString(),
    },
  });
}

/**
 * Log suspicious activity
 */
export async function logSuspiciousActivity(
  userId: string | null,
  activity: string,
  details: Record<string, any>,
  ipAddress?: string
) {
  return logAuditAction({
    userId,
    action: 'suspicious_activity',
    resourceType: 'security',
    ipAddress,
    metadata: {
      activity: activity,
      details: details,
      detected_at: new Date().toISOString(),
      severity: 'high',
    },
  });
}

/**
 * Log failed login attempt
 */
export async function logFailedLogin(
  email: string,
  ipAddress?: string,
  userAgent?: string
) {
  return logAuditAction({
    userId: null,
    action: 'failed_login',
    resourceType: 'auth',
    ipAddress,
    userAgent,
    metadata: {
      email: email,
      attempted_at: new Date().toISOString(),
    },
  });
}

/**
 * Log password change
 */
export async function logPasswordChanged(userId: string, ipAddress?: string) {
  return logAuditAction({
    userId,
    action: 'password_changed',
    resourceType: 'auth',
    ipAddress,
    metadata: {
      changed_at: new Date().toISOString(),
    },
  });
}

/**
 * Log email change
 */
export async function logEmailChanged(
  userId: string,
  oldEmail: string,
  newEmail: string
) {
  return logAuditAction({
    userId,
    action: 'email_changed',
    resourceType: 'profile',
    resourceId: userId,
    metadata: {
      old_email: oldEmail,
      new_email: newEmail,
      changed_at: new Date().toISOString(),
    },
  });
}

/**
 * Log data export request
 */
export async function logDataExport(userId: string, dataType: string) {
  return logAuditAction({
    userId,
    action: 'data_export_requested',
    resourceType: 'privacy',
    metadata: {
      data_type: dataType,
      requested_at: new Date().toISOString(),
    },
  });
}

// ============================================
// Query Functions
// ============================================

export interface AuditLog {
  id: string;
  user_id: string | null;
  action: string;
  resource_type: string | null;
  resource_id: string | null;
  ip_address: string | null;
  user_agent: string | null;
  metadata: Record<string, any>;
  created_at: string;
}

/**
 * Get audit logs for a specific user
 */
export async function getUserAuditLogs(userId: string, limit: number = 50): Promise<AuditLog[]> {
  try {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from('audit_logs')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;

    return data || [];
  } catch (error) {
    console.error('Error fetching user audit logs:', error);
    return [];
  }
}

/**
 * Get recent audit logs (admin only)
 */
export async function getRecentAuditLogs(limit: number = 100): Promise<AuditLog[]> {
  try {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from('audit_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;

    return data || [];
  } catch (error) {
    console.error('Error fetching recent audit logs:', error);
    return [];
  }
}

/**
 * Search audit logs by action type
 */
export async function searchAuditLogsByAction(action: string, limit: number = 50): Promise<AuditLog[]> {
  try {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from('audit_logs')
      .select('*')
      .eq('action', action)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw error;

    return data || [];
  } catch (error) {
    console.error('Error searching audit logs:', error);
    return [];
  }
}

/**
 * Get audit logs for a specific resource
 */
export async function getResourceAuditLogs(
  resourceType: string,
  resourceId: string
): Promise<AuditLog[]> {
  try {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from('audit_logs')
      .select('*')
      .eq('resource_type', resourceType)
      .eq('resource_id', resourceId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return data || [];
  } catch (error) {
    console.error('Error fetching resource audit logs:', error);
    return [];
  }
}
