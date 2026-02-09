# 🔧 Gamification Module - Troubleshooting Guide

Quick solutions to common problems when implementing the Progress & Gamification Module.

---

## 🚨 Installation Issues

### Problem: Migration Won't Apply

**Symptoms:**
- Error when running `npx supabase db push`
- "Table already exists" error
- Permission denied errors

**Solutions:**

1. **Check if table already exists:**
```sql
-- Run in SQL Editor
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name = 'student_progress';
```
- If exists, you can drop and recreate:
```sql
DROP TABLE IF EXISTS student_progress CASCADE;
-- Then run migration again
```

2. **Check Supabase connection:**
```bash
npx supabase status
# Should show connected
```

3. **Manual migration:**
- Copy entire SQL from migration file
- Paste into Supabase Dashboard → SQL Editor
- Run line by line if full script fails

4. **Permission issues:**
- Ensure you're logged into Supabase CLI
- Check you have admin access to project

---

## 🗄️ Database Issues

### Problem: student_progress Rows Not Created

**Symptoms:**
- New students don't have progress entries
- Error when fetching progress
- `getStudentProgress()` returns null

**Solutions:**

1. **Verify trigger exists:**
```sql
SELECT trigger_name 
FROM information_schema.triggers 
WHERE trigger_name = 'create_student_progress_trigger';
```

2. **Manually create missing rows:**
```sql
INSERT INTO student_progress (student_id)
SELECT id FROM profiles WHERE role = 'student'
ON CONFLICT (student_id) DO NOTHING;
```

3. **Test trigger:**
```sql
-- Create test student
INSERT INTO profiles (id, email, role, full_name)
VALUES (gen_random_uuid(), 'test@test.com', 'student', 'Test Student');

-- Check if progress row created
SELECT * FROM student_progress 
WHERE student_id = (SELECT id FROM profiles WHERE email = 'test@test.com');
```

4. **Re-create trigger:**
```sql
DROP TRIGGER IF EXISTS create_student_progress_trigger ON profiles;
-- Then run trigger creation from migration
```

---

### Problem: RLS Blocking Access

**Symptoms:**
- "Row level security policy violation" error
- Cannot read/update progress
- 403 errors in console

**Solutions:**

1. **Verify RLS is enabled:**
```sql
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE tablename = 'student_progress';
-- rowsecurity should be TRUE
```

2. **Check policies exist:**
```sql
SELECT policyname, cmd 
FROM pg_policies 
WHERE tablename = 'student_progress';
-- Should see 4 policies
```

3. **Test policy with specific user:**
```sql
-- In Supabase SQL Editor (auto uses auth.uid())
SELECT * FROM student_progress WHERE student_id = auth.uid();
```

4. **Temporarily disable RLS for testing:**
```sql
ALTER TABLE student_progress DISABLE ROW LEVEL SECURITY;
-- Remember to re-enable after testing!
```

5. **Re-create policies:**
- Drop all policies:
```sql
DROP POLICY IF EXISTS "Students can view own progress" ON student_progress;
-- Repeat for all 4 policies
```
- Re-run policy creation from migration

---

### Problem: Badges Not Saving

**Symptoms:**
- `badges_earned` stays empty
- New badges don't persist
- JSONB errors in logs

**Solutions:**

1. **Check JSONB format:**
```sql
-- Should be valid JSONB array
SELECT badges_earned FROM student_progress;
-- Should look like: ["first_step", "conversation_starter"]
```

2. **Verify column type:**
```sql
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'student_progress' 
AND column_name = 'badges_earned';
-- Should be: jsonb
```

3. **Test manual insert:**
```sql
UPDATE student_progress 
SET badges_earned = '["first_step"]'::jsonb
WHERE student_id = 'YOUR_USER_ID';
```

4. **Reset corrupted badges:**
```sql
UPDATE student_progress 
SET badges_earned = '[]'::jsonb
WHERE badges_earned IS NULL 
OR NOT jsonb_typeof(badges_earned) = 'array';
```

---

## 🎨 Frontend Issues

### Problem: Gamification Card Not Appearing

**Symptoms:**
- Card doesn't show on dashboard
- Blank space where card should be
- Component not rendering

**Solutions:**

1. **Check import:**
```tsx
import StudentGamificationCard from '@/components/StudentGamificationCard';
// Make sure path is correct
```

2. **Verify user ID passed:**
```tsx
console.log('User ID:', user.id);
// Should log valid UUID
```

3. **Check for errors:**
- Open browser console (F12)
- Look for red errors
- Check Network tab for failed requests

4. **Verify file location:**
```bash
ls components/StudentGamificationCard.tsx
# Should exist
```

5. **Try with fallback:**
```tsx
{user && user.id ? (
  <StudentGamificationCard studentId={user.id} showTitle={true} />
) : (
  <p>Loading...</p>
)}
```

---

### Problem: Badge Modal Not Showing

**Symptoms:**
- Complete class but no modal appears
- No celebration when earning badge
- Silent badge earning

**Solutions:**

1. **Check ClassroomClient integration:**
```tsx
// Search for this in ClassroomClient.tsx
import { updateStudentProgress } from '@/lib/actions/gamification';
import { Badge } from '@/lib/gamification';
```

2. **Verify state variables:**
```tsx
const [newBadges, setNewBadges] = useState<Badge[]>([]);
const [showBadgeModal, setShowBadgeModal] = useState(false);
```

3. **Check handleEndClass code:**
```tsx
// Should have this block
if (studentId && durationMinutes > 0) {
  const progressResult = await updateStudentProgress(studentId, durationMinutes);
  if (progressResult.success && progressResult.newBadges.length > 0) {
    setNewBadges(progressResult.newBadges);
    setShowBadgeModal(true);
  }
}
```

4. **Check modal JSX:**
```tsx
{showBadgeModal && newBadges.length > 0 && (
  <div className="fixed inset-0 bg-black bg-opacity-50...">
```

5. **Debug with console logs:**
```tsx
const progressResult = await updateStudentProgress(studentId, durationMinutes);
console.log('Progress result:', progressResult);
console.log('New badges:', progressResult.newBadges);
```

---

### Problem: Stats Not Updating

**Symptoms:**
- Complete class but stats stay at 0
- Dashboard shows old data
- Numbers don't change

**Solutions:**

1. **Hard refresh page:**
- Press Ctrl+Shift+R (Windows/Linux)
- Press Cmd+Shift+R (Mac)

2. **Check if updateStudentProgress called:**
```tsx
// Add console.log in handleEndClass
console.log('Calling updateStudentProgress with:', studentId, durationMinutes);
```

3. **Verify database updated:**
```sql
SELECT * FROM student_progress WHERE student_id = 'USER_ID';
-- Check if values changed
```

4. **Check cache issues:**
```tsx
// In StudentGamificationCard.tsx
useEffect(() => {
  loadProgress();
}, [studentId]); // Re-runs when studentId changes
```

5. **Force re-fetch:**
- Add a refresh button:
```tsx
<button onClick={() => loadProgress()}>Refresh Stats</button>
```

---

### Problem: Badges Show Incorrectly

**Symptoms:**
- Earned badges show as locked
- Wrong badges highlighted
- Badge colors wrong

**Solutions:**

1. **Check badge IDs match:**
```tsx
// In lib/gamification.ts
console.log('BADGES:', BADGES.map(b => b.id));

// In database
SELECT badges_earned FROM student_progress;
// IDs should match exactly
```

2. **Verify condition logic:**
```tsx
// Test badge condition manually
const stats = {
  total_classes_completed: 5,
  total_minutes_spoken: 150,
  current_streak: 3
};

BADGES.forEach(badge => {
  console.log(badge.name, badge.condition(stats));
});
```

3. **Check earnedBadgeIds:**
```tsx
// In StudentGamificationCard.tsx
console.log('Earned badge IDs:', earnedBadgeIds);
console.log('All badges:', BADGES.map(b => b.id));
```

4. **Verify JSONB parsing:**
```tsx
const earnedBadgeIds = Array.isArray(progress.badges_earned)
  ? progress.badges_earned
  : [];
console.log('Parsed IDs:', earnedBadgeIds);
```

---

## 🔄 Streak Issues

### Problem: Streak Not Incrementing

**Symptoms:**
- Complete classes on consecutive days but streak stays at 1
- Streak never goes up
- Always resets to 1

**Solutions:**

1. **Check timezone:**
```tsx
// In gamification.ts server action
console.log('Today:', new Date().toISOString());
console.log('Last class:', currentProgress.last_class_date);
```

2. **Verify date comparison:**
```tsx
const now = new Date();
const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
console.log('Today (date only):', today);

const lastClassDate = new Date(currentProgress.last_class_date);
const lastClassDay = new Date(
  lastClassDate.getFullYear(),
  lastClassDate.getMonth(),
  lastClassDate.getDate()
);
console.log('Last class day:', lastClassDay);

const daysDiff = Math.floor(
  (today.getTime() - lastClassDay.getTime()) / (1000 * 60 * 60 * 24)
);
console.log('Days difference:', daysDiff);
```

3. **Test manually:**
```sql
-- Set last_class_date to yesterday
UPDATE student_progress
SET last_class_date = NOW() - INTERVAL '1 day',
    current_streak = 1
WHERE student_id = 'YOUR_USER_ID';

-- Now complete a class
-- Streak should become 2
```

4. **Check for same-day logic:**
```tsx
if (daysDifference === 0) {
  // Same day - should keep streak
  newStreak = currentProgress.current_streak;
  console.log('Same day detected, keeping streak:', newStreak);
}
```

---

### Problem: Streak Resets Incorrectly

**Symptoms:**
- Streak resets when it shouldn't
- Lose streak despite daily activity
- Unpredictable streak behavior

**Solutions:**

1. **Verify days calculation:**
```tsx
// Add extensive logging
console.log('Last class date:', currentProgress.last_class_date);
console.log('Current date:', new Date().toISOString());
console.log('Days diff:', daysDifference);
console.log('Old streak:', currentProgress.current_streak);
console.log('New streak:', newStreak);
```

2. **Test edge cases:**
```tsx
// Test crossing midnight
// Complete class at 11:50 PM
// Complete another at 12:10 AM
// Should increment, not reset
```

3. **Consider timezone issues:**
- User in different timezone than server
- Use UTC consistently:
```tsx
const today = new Date();
const todayUTC = Date.UTC(
  today.getUTCFullYear(),
  today.getUTCMonth(),
  today.getUTCDate()
);
```

---

## 🐛 Runtime Errors

### Problem: "Cannot read property of undefined"

**Solutions:**

1. **Check null safety:**
```tsx
const studentId = booking.student_id || booking.student?.id;
if (!studentId) {
  console.error('No student ID found');
  return;
}
```

2. **Verify data structure:**
```tsx
console.log('Booking:', booking);
console.log('Student ID:', booking.student_id);
console.log('Student object:', booking.student);
```

3. **Add optional chaining:**
```tsx
const durationMinutes = booking?.duration_minutes || 0;
```

---

### Problem: Server Action Fails Silently

**Solutions:**

1. **Check error object:**
```tsx
const progressResult = await updateStudentProgress(studentId, durationMinutes);
if (!progressResult.success) {
  console.error('Update failed:', progressResult.error);
  alert('Failed to update progress: ' + progressResult.error);
}
```

2. **Add try-catch:**
```tsx
try {
  const result = await updateStudentProgress(studentId, durationMinutes);
} catch (error) {
  console.error('Exception:', error);
}
```

3. **Check network:**
- Open DevTools → Network tab
- Look for failed requests
- Check response body for errors

---

## 🎯 Performance Issues

### Problem: Slow Loading

**Solutions:**

1. **Add loading states:**
```tsx
if (loading) {
  return <div>Loading progress...</div>;
}
```

2. **Check query performance:**
```sql
EXPLAIN ANALYZE
SELECT * FROM student_progress WHERE student_id = 'USER_ID';
-- Should use index
```

3. **Optimize queries:**
```tsx
// Only fetch what you need
.select('student_id, total_classes_completed, total_minutes_spoken')
```

4. **Add memoization:**
```tsx
const earnedBadges = useMemo(() => {
  return earnedBadgeIds
    .map((id) => getBadgeById(id))
    .filter((badge): badge is Badge => badge !== undefined);
}, [earnedBadgeIds]);
```

---

## 📱 UI Issues

### Problem: Modal Not Closing

**Solutions:**

1. **Check onClick handlers:**
```tsx
<div 
  className="fixed inset-0..."
  onClick={() => setShowBadgeModal(false)} // ← Should close
>
```

2. **Stop propagation on inner content:**
```tsx
<div 
  className="bg-white..."
  onClick={(e) => e.stopPropagation()} // ← Prevent close
>
```

---

### Problem: Responsive Layout Broken

**Solutions:**

1. **Check Tailwind classes:**
```tsx
// Should have breakpoint prefixes
className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4"
```

2. **Test different viewports:**
- Chrome DevTools → Toggle device toolbar
- Test: Mobile (375px), Tablet (768px), Desktop (1024px+)

3. **Check for fixed widths:**
```tsx
// Bad
style={{ width: '500px' }}

// Good
className="w-full max-w-md"
```

---

## 🔐 Security Issues

### Problem: Students Can See Others' Progress

**Solutions:**

1. **Verify RLS policies:**
```sql
-- Test as different user
SELECT * FROM student_progress;
-- Should only see own row
```

2. **Check server action:**
```tsx
// Should verify ownership
const { data: { user } } = await supabase.auth.getUser();
if (user.id !== studentId) {
  return { success: false, error: 'Unauthorized' };
}
```

---

## 🧹 Cleanup & Reset

### Reset Student Progress (For Testing)

```sql
-- Reset specific student
UPDATE student_progress
SET 
  total_classes_completed = 0,
  total_minutes_spoken = 0,
  current_streak = 0,
  badges_earned = '[]'::jsonb,
  last_class_date = NULL
WHERE student_id = 'USER_ID';

-- Reset all students (DANGER!)
UPDATE student_progress
SET 
  total_classes_completed = 0,
  total_minutes_spoken = 0,
  current_streak = 0,
  badges_earned = '[]'::jsonb,
  last_class_date = NULL;
```

### Delete and Recreate

```sql
-- Complete reset
DROP TABLE IF EXISTS student_progress CASCADE;
DROP FUNCTION IF EXISTS create_student_progress_on_signup() CASCADE;
DROP FUNCTION IF EXISTS update_student_progress_timestamp() CASCADE;

-- Then re-run migration
```

---

## 📞 Getting Help

### Still Stuck?

1. **Check browser console** - Look for errors (F12)
2. **Check Supabase logs** - Dashboard → Logs
3. **Verify environment** - Node version, dependencies
4. **Clear cache** - Browser cache, build cache
5. **Restart dev server** - `npm run dev`

### Gather Debug Info

```tsx
// Add this temporarily
console.log({
  userId: user?.id,
  bookingId: booking.id,
  studentId: booking.student_id,
  duration: booking.duration_minutes,
  status: booking.status
});
```

```sql
-- Check database state
SELECT * FROM student_progress WHERE student_id = 'USER_ID';
SELECT * FROM bookings WHERE student_id = 'USER_ID' ORDER BY created_at DESC LIMIT 5;
```

---

## ✅ Quick Fixes Summary

| Problem | Quick Fix |
|---------|-----------|
| Modal not showing | Add console.logs to handleEndClass |
| Stats not updating | Hard refresh (Ctrl+Shift+R) |
| RLS blocking | Check policies in Supabase Dashboard |
| Streak wrong | Log timezone and dates |
| Badges wrong | Verify badge IDs match database |
| Slow loading | Add loading states |
| Migration fails | Run SQL manually line by line |

---

**Remember:** Most issues are caused by:
1. ✅ RLS policies not set correctly
2. ✅ Trigger not created
3. ✅ Badge IDs mismatch
4. ✅ Missing null checks
5. ✅ Cache issues

**Pro tip:** Always check browser console and Supabase logs first!

---

*Need more help? Review GAMIFICATION_MODULE.md for detailed explanations.*
