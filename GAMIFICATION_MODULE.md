# Progress & Gamification Module - Implementation Guide

## Overview

This module adds a comprehensive gamification system to QuickTutor that tracks student progress, awards badges, and increases engagement through visual feedback and achievements.

---

## 📁 Files Created

### 1. Database Migration
**File:** `supabase/migrations/add_student_progress_gamification.sql`

Creates the `student_progress` table with:
- `student_id` (Primary Key, references profiles)
- `total_minutes_spoken` (Integer)
- `total_classes_completed` (Integer)
- `current_streak` (Integer)
- `badges_earned` (JSONB array)
- `last_class_date` (Timestamp)

**Features:**
- Automatic row creation via trigger when a new student profile is created
- Row Level Security (RLS) policies for secure access
- Automatic timestamp updates
- Backfills existing students

### 2. Types and Constants
**File:** `lib/gamification.ts`

Defines:
- `Badge` interface
- `StudentStats` interface
- `StudentProgress` interface
- `BADGES` constant array with 8 badges
- Helper functions for badge calculations

**Available Badges:**
1. 🎯 **First Step** - Complete 1 class
2. 💬 **Conversation Starter** - 30+ minutes spoken
3. 📚 **Dedicated Learner** - 5 classes completed
4. 🔥 **Week Streak** - 3-day streak
5. 🗣️ **Chatterbox** - 100+ minutes spoken
6. ⭐ **Consistent Learner** - 10 classes completed
7. 🏃 **Marathon Speaker** - 300+ minutes spoken
8. 🏆 **Two Week Warrior** - 7-day streak

### 3. Server Actions
**File:** `lib/actions/gamification.ts`

**Functions:**
- `updateStudentProgress(studentId, durationMinutes)` - Main function to update progress after class
- `getStudentProgress(studentId)` - Fetch current progress
- `initializeStudentProgress(studentId)` - Fallback initialization

**Key Logic:**
- Increments class count and minutes
- Calculates streaks:
  - Same day = keep current streak
  - Yesterday = increment streak
  - Otherwise = reset to 1
- Checks for new badges
- Returns `{ success, newBadges, updatedProgress }`

### 4. UI Component
**File:** `components/StudentGamificationCard.tsx`

**Features:**
- Stats cards showing total classes, minutes spoken, and current streak
- Progress bar for next badge
- Badge grid with earned/locked states
- Interactive badge details modal
- Motivational messages
- Responsive design with Tailwind CSS

**Usage:**
```tsx
<StudentGamificationCard 
  studentId={currentUserId} 
  showTitle={true} 
/>
```

### 5. Integration
**File:** `components/ClassroomClient.tsx` (Modified)

**Changes:**
1. Added imports for gamification functions
2. Added state for new badges modal
3. Integrated `updateStudentProgress()` in `handleEndClass()`
4. Added badge celebration modal UI

---

## 🚀 Deployment Instructions

### Step 1: Apply Database Migration

```bash
# Navigate to your project directory
cd /Users/yuanping/quicktutor\ web2

# Apply the migration using Supabase CLI
npx supabase db push

# OR manually apply via Supabase Dashboard:
# 1. Go to SQL Editor
# 2. Copy contents of supabase/migrations/add_student_progress_gamification.sql
# 3. Run the SQL
```

### Step 2: Verify Database Setup

Check that:
- `student_progress` table exists
- Trigger `create_student_progress_trigger` is created
- RLS policies are enabled
- Existing students have rows in `student_progress`

### Step 3: Test the System

1. **Complete a class as a student**
2. **Verify the badge modal appears** if you earn a badge
3. **Check the student dashboard** to see the gamification card

---

## 🎨 Adding the Gamification Card to Student Dashboard

Add the gamification card to your student home page:

**File:** `app/student/home/page.tsx` (or wherever your student dashboard is)

```tsx
import StudentGamificationCard from '@/components/StudentGamificationCard';

export default async function StudentHomePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  return (
    <div className="space-y-6">
      {/* Existing dashboard content */}
      
      {/* Add Gamification Card */}
      {user && (
        <StudentGamificationCard 
          studentId={user.id} 
          showTitle={true} 
        />
      )}
      
      {/* Other content */}
    </div>
  );
}
```

---

## 🔧 Customization

### Adding New Badges

Edit `lib/gamification.ts` and add to the `BADGES` array:

```typescript
{
  id: 'your_badge_id',
  name: 'Your Badge Name',
  description: 'Badge description',
  icon: '🎖️',
  color: 'bg-teal-500',
  condition: (stats) => stats.total_classes_completed >= 20,
}
```

### Adjusting Streak Logic

Modify the streak calculation in `lib/actions/gamification.ts`:

```typescript
// Current logic:
// Same day = keep streak
// Yesterday = increment
// Otherwise = reset

// You can customize this based on your needs
```

### Changing Badge Colors

Update the `color` property in `BADGES` array with any Tailwind color class:
- `bg-blue-500`
- `bg-green-500`
- `bg-purple-500`
- etc.

---

## 🧪 Testing

### Manual Testing Checklist

- [ ] New student signup creates `student_progress` row
- [ ] Completing a class updates statistics
- [ ] Earning first badge shows celebration modal
- [ ] Badge modal displays correct badge info
- [ ] Gamification card displays on student dashboard
- [ ] Locked badges show with lock icon
- [ ] Earned badges show in color
- [ ] Progress bar updates correctly
- [ ] Streak increments on consecutive days
- [ ] Streak resets after missing a day

### Test Scenarios

**Scenario 1: First Class**
1. New student completes first class (30 min)
2. Should earn: "First Step" and "Conversation Starter"
3. Celebration modal should appear with both badges

**Scenario 2: Building a Streak**
1. Complete class on Day 1
2. Complete class on Day 2 (next day)
3. Streak should be 2
4. Skip Day 3
5. Complete class on Day 4
6. Streak should reset to 1

**Scenario 3: Multiple Badges**
1. Complete 5 classes of 30 minutes each
2. Should earn: First Step, Conversation Starter, Dedicated Learner

---

## 🐛 Troubleshooting

### Issue: Progress not updating
**Solution:** Check that:
- `updateStudentProgress()` is being called
- Student ID is valid
- Duration is a positive number
- Database connection is working

### Issue: Badges not showing
**Solution:** Check:
- `badges_earned` field in database is valid JSONB
- Badge IDs match those in `BADGES` constant
- RLS policies allow reading

### Issue: Streak not calculating correctly
**Solution:** Verify:
- `last_class_date` is being updated
- Timezone handling is correct
- Date comparison logic in server action

### Issue: Modal not appearing
**Solution:** Check:
- `newBadges` state is being set
- `showBadgeModal` state is true
- No CSS z-index conflicts

---

## 📊 Database Queries for Monitoring

### Check student progress
```sql
SELECT * FROM student_progress
WHERE student_id = 'USER_ID_HERE';
```

### Find top students by classes
```sql
SELECT 
  p.full_name,
  sp.total_classes_completed,
  sp.total_minutes_spoken,
  sp.current_streak,
  jsonb_array_length(sp.badges_earned) as badge_count
FROM student_progress sp
JOIN profiles p ON p.id = sp.student_id
ORDER BY total_classes_completed DESC
LIMIT 10;
```

### Find students with specific badge
```sql
SELECT 
  p.full_name,
  sp.badges_earned
FROM student_progress sp
JOIN profiles p ON p.id = sp.student_id
WHERE sp.badges_earned @> '["dedicated_learner"]'::jsonb;
```

---

## 🎯 Future Enhancements

Potential additions to consider:

1. **Leaderboards** - Show top students globally or by subject
2. **Points System** - Award points for various actions
3. **Badge Levels** - Bronze/Silver/Gold versions of badges
4. **Social Sharing** - Share achievements on social media
5. **Custom Avatars** - Unlock avatar items with badges
6. **Achievement Notifications** - Email/push notifications for new badges
7. **Weekly Challenges** - Time-limited special badges
8. **Tutor Badges** - Similar system for tutors
9. **Team Challenges** - Group achievements
10. **Redemption Shop** - Exchange points for rewards

---

## 📝 Type Safety Notes

All functions include proper TypeScript types:
- Input validation
- Return type definitions
- Error handling with typed results
- Null safety checks

---

## 🔒 Security Considerations

- ✅ RLS policies prevent unauthorized access
- ✅ Server actions validate inputs
- ✅ Student can only update their own progress
- ✅ Badge calculations happen server-side
- ✅ JSONB validation prevents injection

---

## 📞 Support

If you encounter issues:
1. Check console logs for errors
2. Verify database migration applied correctly
3. Test with a fresh student account
4. Review RLS policies in Supabase Dashboard

---

## Summary

This gamification module provides a complete, production-ready system for tracking student progress and awarding achievements. It's designed to be:
- **Robust** - Error handling throughout
- **Scalable** - Efficient database queries
- **Extensible** - Easy to add new badges
- **Secure** - Proper RLS and validation
- **Engaging** - Beautiful UI with celebrations

Enjoy building an engaging learning experience! 🚀
