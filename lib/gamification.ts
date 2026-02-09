// Step 2: Types and Constants for Gamification Module

/**
 * Represents a gamification badge that students can earn
 */
export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string; // Emoji or icon identifier
  color: string; // Tailwind CSS color classes
  condition: (stats: StudentStats) => boolean;
}

/**
 * Student statistics used for badge calculations
 */
export interface StudentStats {
  total_minutes_spoken: number;
  total_classes_completed: number;
  current_streak: number;
}

/**
 * Student progress data from database
 */
export interface StudentProgress {
  student_id: string;
  total_minutes_spoken: number;
  total_classes_completed: number;
  current_streak: number;
  badges_earned: string[]; // Array of badge IDs
  last_class_date: string | null;
  created_at: string;
  updated_at: string;
}

/**
 * All available badges in the system
 * Add new badges here to expand the gamification system
 */
export const BADGES: Badge[] = [
  {
    id: 'first_step',
    name: 'First Step',
    description: 'Complete your very first tutoring class',
    icon: '🎯',
    color: 'bg-blue-500',
    condition: (stats) => stats.total_classes_completed >= 1,
  },
  {
    id: 'conversation_starter',
    name: 'Conversation Starter',
    description: 'Speak for a total of 30 minutes or more',
    icon: '💬',
    color: 'bg-green-500',
    condition: (stats) => stats.total_minutes_spoken >= 30,
  },
  {
    id: 'dedicated_learner',
    name: 'Dedicated Learner',
    description: 'Complete 5 tutoring classes',
    icon: '📚',
    color: 'bg-purple-500',
    condition: (stats) => stats.total_classes_completed >= 5,
  },
  {
    id: 'week_streak',
    name: 'Week Streak',
    description: 'Maintain a learning streak for 3 consecutive days',
    icon: '🔥',
    color: 'bg-orange-500',
    condition: (stats) => stats.current_streak >= 3,
  },
  {
    id: 'chatterbox',
    name: 'Chatterbox',
    description: 'Speak for a total of 100 minutes',
    icon: '🗣️',
    color: 'bg-pink-500',
    condition: (stats) => stats.total_minutes_spoken >= 100,
  },
  {
    id: 'consistent_learner',
    name: 'Consistent Learner',
    description: 'Complete 10 tutoring classes',
    icon: '⭐',
    color: 'bg-yellow-500',
    condition: (stats) => stats.total_classes_completed >= 10,
  },
  {
    id: 'marathon_speaker',
    name: 'Marathon Speaker',
    description: 'Speak for a total of 300 minutes',
    icon: '🏃',
    color: 'bg-red-500',
    condition: (stats) => stats.total_minutes_spoken >= 300,
  },
  {
    id: 'two_week_streak',
    name: 'Two Week Warrior',
    description: 'Maintain a learning streak for 7 consecutive days',
    icon: '🏆',
    color: 'bg-indigo-500',
    condition: (stats) => stats.current_streak >= 7,
  },
];

/**
 * Check which badges a student has earned based on their stats
 */
export function checkEarnedBadges(stats: StudentStats): Badge[] {
  return BADGES.filter((badge) => badge.condition(stats));
}

/**
 * Find newly earned badges by comparing current stats with previously earned badges
 */
export function findNewBadges(
  stats: StudentStats,
  previouslyEarnedIds: string[]
): Badge[] {
  const allEarned = checkEarnedBadges(stats);
  return allEarned.filter((badge) => !previouslyEarnedIds.includes(badge.id));
}

/**
 * Get the next badge the student is working towards
 */
export function getNextBadge(
  stats: StudentStats,
  earnedBadgeIds: string[]
): Badge | null {
  const unearnedBadges = BADGES.filter(
    (badge) => !earnedBadgeIds.includes(badge.id) && !badge.condition(stats)
  );

  // Sort by "closest to earning" - this is a simple heuristic
  // You can make this more sophisticated based on your needs
  return unearnedBadges[0] || null;
}

/**
 * Calculate progress percentage towards a specific badge
 */
export function calculateBadgeProgress(
  badge: Badge,
  stats: StudentStats
): number {
  // This is a simplified version - you may want to make it more sophisticated
  switch (badge.id) {
    case 'first_step':
      return Math.min(100, (stats.total_classes_completed / 1) * 100);
    case 'conversation_starter':
      return Math.min(100, (stats.total_minutes_spoken / 30) * 100);
    case 'dedicated_learner':
      return Math.min(100, (stats.total_classes_completed / 5) * 100);
    case 'week_streak':
      return Math.min(100, (stats.current_streak / 3) * 100);
    case 'chatterbox':
      return Math.min(100, (stats.total_minutes_spoken / 100) * 100);
    case 'consistent_learner':
      return Math.min(100, (stats.total_classes_completed / 10) * 100);
    case 'marathon_speaker':
      return Math.min(100, (stats.total_minutes_spoken / 300) * 100);
    case 'two_week_streak':
      return Math.min(100, (stats.current_streak / 7) * 100);
    default:
      return 0;
  }
}

/**
 * Get a badge by its ID
 */
export function getBadgeById(badgeId: string): Badge | undefined {
  return BADGES.find((badge) => badge.id === badgeId);
}

/**
 * Format minutes into a human-readable string
 */
export function formatMinutes(minutes: number): string {
  if (minutes < 60) {
    return `${minutes} min`;
  }
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  if (remainingMinutes === 0) {
    return `${hours} hr`;
  }
  return `${hours} hr ${remainingMinutes} min`;
}
