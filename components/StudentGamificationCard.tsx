'use client';

import { useEffect, useState } from 'react';
import {
  Badge,
  BADGES,
  StudentProgress,
  getBadgeById,
  getNextBadge,
  calculateBadgeProgress,
  formatMinutes,
} from '@/lib/gamification';
import { getStudentProgress } from '@/lib/actions/gamification';

interface StudentGamificationCardProps {
  studentId: string;
  showTitle?: boolean;
}

export default function StudentGamificationCard({
  studentId,
  showTitle = true,
}: StudentGamificationCardProps) {
  const [progress, setProgress] = useState<StudentProgress | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedBadge, setSelectedBadge] = useState<Badge | null>(null);

  useEffect(() => {
    loadProgress();
  }, [studentId]);

  const loadProgress = async () => {
    setLoading(true);
    try {
      const data = await getStudentProgress(studentId);
      setProgress(data);
    } catch (error) {
      console.error('Error loading progress:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6 animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>
        <div className="space-y-4">
          <div className="h-20 bg-gray-200 rounded"></div>
          <div className="h-20 bg-gray-200 rounded"></div>
          <div className="h-32 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (!progress) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <p className="text-gray-500 text-center">
          Complete your first class to start earning badges! 🎯
        </p>
      </div>
    );
  }

  const earnedBadgeIds = Array.isArray(progress.badges_earned)
    ? progress.badges_earned
    : [];
  const earnedBadges = earnedBadgeIds
    .map((id) => getBadgeById(id))
    .filter((badge): badge is Badge => badge !== undefined);

  const stats = {
    total_minutes_spoken: progress.total_minutes_spoken,
    total_classes_completed: progress.total_classes_completed,
    current_streak: progress.current_streak,
  };

  const nextBadge = getNextBadge(stats, earnedBadgeIds);
  const nextBadgeProgress = nextBadge
    ? calculateBadgeProgress(nextBadge, stats)
    : 0;

  return (
    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg shadow-lg p-6 border border-blue-100">
      {showTitle && (
        <div className="flex items-center gap-3 mb-6">
          <span className="text-3xl">🏆</span>
          <h2 className="text-2xl font-bold text-gray-900">
            Your Progress & Achievements
          </h2>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {/* Total Classes */}
        <div className="bg-white rounded-lg p-4 shadow-sm border border-blue-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Classes</p>
              <p className="text-3xl font-bold text-blue-600 mt-1">
                {progress.total_classes_completed}
              </p>
            </div>
            <span className="text-4xl">📚</span>
          </div>
        </div>

        {/* Total Minutes Spoken */}
        <div className="bg-white rounded-lg p-4 shadow-sm border border-green-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Time Spoken</p>
              <p className="text-3xl font-bold text-green-600 mt-1">
                {formatMinutes(progress.total_minutes_spoken)}
              </p>
            </div>
            <span className="text-4xl">⏱️</span>
          </div>
        </div>

        {/* Current Streak */}
        <div className="bg-white rounded-lg p-4 shadow-sm border border-orange-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Current Streak</p>
              <p className="text-3xl font-bold text-orange-600 mt-1 flex items-center gap-2">
                {progress.current_streak}
                <span className="text-2xl">🔥</span>
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-500">
                {progress.current_streak === 0
                  ? 'Start today!'
                  : progress.current_streak === 1
                  ? 'Keep going!'
                  : `${progress.current_streak} days`}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Next Badge Progress */}
      {nextBadge && (
        <div className="bg-white rounded-lg p-4 mb-6 shadow-sm border border-purple-100">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span className="text-2xl">{nextBadge.icon}</span>
              <div>
                <p className="text-sm font-semibold text-gray-900">
                  Next Badge: {nextBadge.name}
                </p>
                <p className="text-xs text-gray-600">{nextBadge.description}</p>
              </div>
            </div>
            <span className="text-lg font-bold text-purple-600">
              {Math.round(nextBadgeProgress)}%
            </span>
          </div>
          {/* Progress Bar */}
          <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
            <div
              className="bg-gradient-to-r from-purple-500 to-blue-500 h-full rounded-full transition-all duration-500 ease-out"
              style={{ width: `${nextBadgeProgress}%` }}
            ></div>
          </div>
        </div>
      )}

      {/* Badge Grid */}
      <div className="bg-white rounded-lg p-4 shadow-sm">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <span>🎖️</span>
          Badges ({earnedBadges.length}/{BADGES.length})
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {BADGES.map((badge) => {
            const isEarned = earnedBadgeIds.includes(badge.id);
            return (
              <button
                key={badge.id}
                onClick={() => setSelectedBadge(badge)}
                className={`
                  relative p-4 rounded-lg border-2 transition-all duration-200
                  ${
                    isEarned
                      ? `${badge.color} border-transparent text-white hover:scale-105 shadow-md`
                      : 'bg-gray-100 border-gray-300 opacity-50 hover:opacity-75'
                  }
                `}
              >
                {/* Lock Icon for Locked Badges */}
                {!isEarned && (
                  <div className="absolute top-2 right-2 text-xs">
                    <span className="text-gray-500">🔒</span>
                  </div>
                )}

                {/* Badge Icon */}
                <div className="text-4xl mb-2">{badge.icon}</div>

                {/* Badge Name */}
                <p
                  className={`text-xs font-semibold truncate ${
                    isEarned ? 'text-white' : 'text-gray-600'
                  }`}
                >
                  {badge.name}
                </p>

                {/* Progress Hint for Unlocked Badges */}
                {!isEarned && (
                  <p className="text-xs text-gray-500 mt-1">
                    {Math.round(calculateBadgeProgress(badge, stats))}%
                  </p>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Badge Detail Modal */}
      {selectedBadge && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedBadge(null)}
        >
          <div
            className="bg-white rounded-lg p-6 max-w-md w-full shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-center">
              <div className="text-6xl mb-4">{selectedBadge.icon}</div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">
                {selectedBadge.name}
              </h3>
              <p className="text-gray-600 mb-4">{selectedBadge.description}</p>

              {earnedBadgeIds.includes(selectedBadge.id) ? (
                <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                  <p className="text-green-800 font-semibold flex items-center justify-center gap-2">
                    <span>✅</span>
                    Badge Earned!
                  </p>
                </div>
              ) : (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <p className="text-blue-800 font-semibold mb-2">
                    Progress: {Math.round(calculateBadgeProgress(selectedBadge, stats))}%
                  </p>
                  <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-blue-500 h-full rounded-full transition-all"
                      style={{
                        width: `${calculateBadgeProgress(selectedBadge, stats)}%`,
                      }}
                    ></div>
                  </div>
                </div>
              )}

              <button
                onClick={() => setSelectedBadge(null)}
                className="mt-4 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 px-6 rounded-lg transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Motivational Message */}
      {earnedBadges.length === 0 && (
        <div className="mt-6 bg-blue-100 border border-blue-200 rounded-lg p-4">
          <p className="text-blue-800 text-center font-medium">
            🎯 Complete your first class to earn your first badge!
          </p>
        </div>
      )}

      {earnedBadges.length > 0 && earnedBadges.length < BADGES.length && (
        <div className="mt-6 bg-green-100 border border-green-200 rounded-lg p-4">
          <p className="text-green-800 text-center font-medium">
            🌟 Great progress! Keep learning to unlock more badges!
          </p>
        </div>
      )}

      {earnedBadges.length === BADGES.length && (
        <div className="mt-6 bg-yellow-100 border border-yellow-200 rounded-lg p-4">
          <p className="text-yellow-800 text-center font-bold text-lg">
            🏆 Congratulations! You've earned all badges! 🎉
          </p>
        </div>
      )}
    </div>
  );
}
