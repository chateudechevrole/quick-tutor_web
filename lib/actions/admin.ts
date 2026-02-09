// Server Actions for Admin User Management

'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export interface AdminActionResult {
  success: boolean;
  message: string;
  error?: string;
}

/**
 * Send a warning message to a user's inbox
 */
export async function sendWarningToUser(
  userId: string,
  warningMessage: string,
  reportId?: string
): Promise<AdminActionResult> {
  try {
    const supabase = await createClient();

    // Get the current admin user
    const { data: { user: adminUser } } = await supabase.auth.getUser();
    
    if (!adminUser) {
      return {
        success: false,
        message: '',
        error: 'Not authenticated',
      };
    }

    // Verify admin role
    const { data: adminProfile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', adminUser.id)
      .single();

    if (adminProfile?.role !== 'admin') {
      return {
        success: false,
        message: '',
        error: 'Unauthorized - Admin access required',
      };
    }

    // Get user details
    const { data: targetUser } = await supabase
      .from('profiles')
      .select('full_name, email')
      .eq('id', userId)
      .single();

    if (!targetUser) {
      return {
        success: false,
        message: '',
        error: 'User not found',
      };
    }

    // Create a notification for the user
    const { error: notificationError } = await supabase
      .from('notifications')
      .insert({
        user_id: userId,
        type: 'warning',
        title: '⚠️ Warning from Administration',
        message: warningMessage,
        link: reportId ? `/reports/${reportId}` : null,
        is_read: false,
      });

    if (notificationError) {
      console.error('Error creating notification:', notificationError);
      return {
        success: false,
        message: '',
        error: 'Failed to send warning notification',
      };
    }

    // Log the action
    console.log(`Admin ${adminUser.id} sent warning to user ${userId}`);

    revalidatePath('/admin/reports');
    revalidatePath(`/admin/reports/${reportId}`);

    return {
      success: true,
      message: `Warning sent successfully to ${targetUser.full_name} (${targetUser.email})`,
    };
  } catch (error: any) {
    console.error('Error sending warning:', error);
    return {
      success: false,
      message: '',
      error: error.message || 'An unexpected error occurred',
    };
  }
}

/**
 * Suspend/Inactivate a user account
 */
export async function suspendUser(
  userId: string,
  reason: string,
  reportId?: string
): Promise<AdminActionResult> {
  try {
    const supabase = await createClient();

    // Get the current admin user
    const { data: { user: adminUser } } = await supabase.auth.getUser();
    
    if (!adminUser) {
      return {
        success: false,
        message: '',
        error: 'Not authenticated',
      };
    }

    // Verify admin role
    const { data: adminProfile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', adminUser.id)
      .single();

    if (adminProfile?.role !== 'admin') {
      return {
        success: false,
        message: '',
        error: 'Unauthorized - Admin access required',
      };
    }

    // Get user details before suspending
    const { data: targetUser } = await supabase
      .from('profiles')
      .select('full_name, email, role, is_active')
      .eq('id', userId)
      .single();

    if (!targetUser) {
      return {
        success: false,
        message: '',
        error: 'User not found',
      };
    }

    if (!targetUser.is_active) {
      return {
        success: false,
        message: '',
        error: 'User is already suspended',
      };
    }

    // Suspend the user (set is_active to false)
    const { error: suspendError } = await supabase
      .from('profiles')
      .update({
        is_active: false,
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId);

    if (suspendError) {
      console.error('Error suspending user:', suspendError);
      return {
        success: false,
        message: '',
        error: 'Failed to suspend user account',
      };
    }

    // If user is a tutor, set them offline
    if (targetUser.role === 'tutor') {
      await supabase
        .from('tutor_profiles')
        .update({ is_online: false })
        .eq('id', userId);
    }

    // Send suspension notification to the user
    await supabase
      .from('notifications')
      .insert({
        user_id: userId,
        type: 'warning',
        title: '🚫 Account Suspended',
        message: `Your account has been suspended by the administration.\n\nReason: ${reason}\n\nPlease contact support for more information.`,
        link: null,
        is_read: false,
      });

    // Log the action
    console.log(`Admin ${adminUser.id} suspended user ${userId} - Reason: ${reason}`);

    revalidatePath('/admin/reports');
    revalidatePath(`/admin/reports/${reportId}`);
    revalidatePath('/admin/users');

    return {
      success: true,
      message: `User account suspended: ${targetUser.full_name} (${targetUser.email})`,
    };
  } catch (error: any) {
    console.error('Error suspending user:', error);
    return {
      success: false,
      message: '',
      error: error.message || 'An unexpected error occurred',
    };
  }
}

/**
 * Reactivate a suspended user account
 */
export async function reactivateUser(
  userId: string,
  note?: string
): Promise<AdminActionResult> {
  try {
    const supabase = await createClient();

    // Get the current admin user
    const { data: { user: adminUser } } = await supabase.auth.getUser();
    
    if (!adminUser) {
      return {
        success: false,
        message: '',
        error: 'Not authenticated',
      };
    }

    // Verify admin role
    const { data: adminProfile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', adminUser.id)
      .single();

    if (adminProfile?.role !== 'admin') {
      return {
        success: false,
        message: '',
        error: 'Unauthorized - Admin access required',
      };
    }

    // Get user details
    const { data: targetUser } = await supabase
      .from('profiles')
      .select('full_name, email, is_active')
      .eq('id', userId)
      .single();

    if (!targetUser) {
      return {
        success: false,
        message: '',
        error: 'User not found',
      };
    }

    if (targetUser.is_active) {
      return {
        success: false,
        message: '',
        error: 'User account is already active',
      };
    }

    // Reactivate the user
    const { error: reactivateError } = await supabase
      .from('profiles')
      .update({
        is_active: true,
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId);

    if (reactivateError) {
      console.error('Error reactivating user:', reactivateError);
      return {
        success: false,
        message: '',
        error: 'Failed to reactivate user account',
      };
    }

    // Send reactivation notification
    await supabase
      .from('notifications')
      .insert({
        user_id: userId,
        type: 'info',
        title: '✅ Account Reactivated',
        message: `Your account has been reactivated by the administration.${note ? `\n\nNote: ${note}` : ''}\n\nYou can now access all platform features.`,
        link: null,
        is_read: false,
      });

    // Log the action
    console.log(`Admin ${adminUser.id} reactivated user ${userId}`);

    revalidatePath('/admin/users');

    return {
      success: true,
      message: `User account reactivated: ${targetUser.full_name} (${targetUser.email})`,
    };
  } catch (error: any) {
    console.error('Error reactivating user:', error);
    return {
      success: false,
      message: '',
      error: error.message || 'An unexpected error occurred',
    };
  }
}
