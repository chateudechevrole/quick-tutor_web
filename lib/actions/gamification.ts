// Step 3: Server Action for Updating Student Progress

'use server';

import { createClient } from '@/lib/supabase/server';
import {
  Badge,
  StudentProgress,
  StudentStats,
  findNewBadges,
} from '@/lib/gamification';

export interface UpdateProgressResult {
  success: boolean;
  newBadges: Badge[];
  error?: string;
  updatedProgress?: StudentProgress;
}

/**
 * Updates student progress after completing a class
 * @param studentId - The ID of the student
 * @param durationMinutes - The duration of the completed class in minutes
 * @returns Result object with success status and any newly earned badges
 */
export async function updateStudentProgress(
  studentId: string,
  durationMinutes: number
): Promise<UpdateProgressResult> {
  try {
    const supabase = await createClient();

    // Validate inputs
    if (!studentId || typeof studentId !== 'string') {
      return {
        success: false,
        newBadges: [],
        error: 'Invalid student ID',
      };
    }

    if (
      typeof durationMinutes !== 'number' ||
      durationMinutes < 0 ||
      !Number.isFinite(durationMinutes)
    ) {
      return {
        success: false,
        newBadges: [],
        error: 'Invalid duration',
      };
    }

    // Get current progress
    let currentProgress;
    const { data, error: fetchError } = await supabase
      .from('student_progress')
      .select('*')
      .eq('student_id', studentId)
      .single();

    if (fetchError) {
      // If student progress doesn't exist, try to create it first
      if (fetchError.code === 'PGRST116') {
        console.log('Student progress not found, creating initial record...');
        const { data: newProgress, error: createError } = await supabase
          .from('student_progress')
          .insert({
            student_id: studentId,
            total_classes_completed: 0,
            total_minutes_spoken: 0,
            current_streak: 0,
            badges_earned: [],
            last_class_date: null,
          })
          .select()
          .single();

        if (createError) {
          console.error('Error creating student progress:', createError);
          return {
            success: false,
            newBadges: [],
            error: 'Failed to create student progress record',
          };
        }

        // Use the newly created record
        currentProgress = newProgress;
      } else {
        console.error('Error fetching student progress:', fetchError);
        return {
          success: false,
          newBadges: [],
          error: 'Failed to fetch student progress',
        };
      }
    } else {
      currentProgress = data;
    }

    if (!currentProgress) {
      return {
        success: false,
        newBadges: [],
        error: 'Student progress not found',
      };
    }

    // Calculate new streak
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    let newStreak = 1;

    if (currentProgress.last_class_date) {
      const lastClassDate = new Date(currentProgress.last_class_date);
      const lastClassDay = new Date(
        lastClassDate.getFullYear(),
        lastClassDate.getMonth(),
        lastClassDate.getDate()
      );

      const daysDifference = Math.floor(
        (today.getTime() - lastClassDay.getTime()) / (1000 * 60 * 60 * 24)
      );

      if (daysDifference === 0) {
        // Same day - keep current streak
        newStreak = currentProgress.current_streak;
      } else if (daysDifference === 1) {
        // Yesterday - increment streak
        newStreak = currentProgress.current_streak + 1;
      } else {
        // More than 1 day - reset streak to 1
        newStreak = 1;
      }
    }

    // Calculate new stats
    const newStats: StudentStats = {
      total_classes_completed: currentProgress.total_classes_completed + 1,
      total_minutes_spoken: currentProgress.total_minutes_spoken + durationMinutes,
      current_streak: newStreak,
    };

    // Check for newly earned badges
    const previouslyEarnedIds = Array.isArray(currentProgress.badges_earned)
      ? currentProgress.badges_earned
      : [];
    const newBadges = findNewBadges(newStats, previouslyEarnedIds);

    // Prepare updated badges array
    const updatedBadgesEarned = [
      ...previouslyEarnedIds,
      ...newBadges.map((badge) => badge.id),
    ];

    // Update the database
    const { data: updatedProgress, error: updateError } = await supabase
      .from('student_progress')
      .update({
        total_classes_completed: newStats.total_classes_completed,
        total_minutes_spoken: newStats.total_minutes_spoken,
        current_streak: newStats.current_streak,
        badges_earned: updatedBadgesEarned,
        last_class_date: now.toISOString(),
      })
      .eq('student_id', studentId)
      .select()
      .single();

    if (updateError) {
      console.error('Error updating student progress:', updateError);
      return {
        success: false,
        newBadges: [],
        error: 'Failed to update student progress',
      };
    }

    return {
      success: true,
      newBadges,
      updatedProgress,
    };
  } catch (error) {
    console.error('Unexpected error in updateStudentProgress:', error);
    return {
      success: false,
      newBadges: [],
      error: 'An unexpected error occurred',
    };
  }
}

/**
 * Fetches the current progress for a student
 * @param studentId - The ID of the student
 */
export async function getStudentProgress(
  studentId: string
): Promise<StudentProgress | null> {
  try {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from('student_progress')
      .select('*')
      .eq('student_id', studentId)
      .single();

    if (error) {
      console.error('Error fetching student progress:', error);
      return null;
    }

    return data;
  } catch (error) {
    console.error('Unexpected error in getStudentProgress:', error);
    return null;
  }
}

/**
 * Initializes progress for a student if it doesn't exist
 * (Normally handled by trigger, but this is a fallback)
 */
export async function initializeStudentProgress(
  studentId: string
): Promise<boolean> {
  try {
    const supabase = await createClient();

    const { error } = await supabase
      .from('student_progress')
      .insert({
        student_id: studentId,
      })
      .select()
      .single();

    if (error) {
      // If error is duplicate key, that's actually fine
      if (error.code === '23505') {
        return true;
      }
      console.error('Error initializing student progress:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Unexpected error in initializeStudentProgress:', error);
    return false;
  }
}
