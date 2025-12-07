# Fix Rating Statistics - Complete Guide

## Problem
Tutor has received 2 ratings from students, but the rating statistics still show "No ratings yet" (rating_average = 0, rating_count = 0).

## Root Cause
1. The rating statistics are not automatically updated when students submit reviews
2. Existing reviews were not counted when the tutor profile was created

## Solution (3 Steps)

### Step 1: Recalculate Existing Ratings

This will fix the current tutor's rating statistics based on existing reviews.

**Go to Supabase Dashboard:**
1. Open https://supabase.com/dashboard
2. Select your project
3. Go to **SQL Editor** in the left sidebar
4. Click **New Query**
5. Copy and paste this SQL:

```sql
-- Recalculate tutor ratings from booking_reviews
UPDATE tutor_profiles tp
SET 
  rating_average = (
    SELECT COALESCE(AVG(rating::NUMERIC), 0)
    FROM booking_reviews
    WHERE tutor_id = tp.id
  ),
  rating_count = (
    SELECT COUNT(*)
    FROM booking_reviews
    WHERE tutor_id = tp.id
  );

-- Recalculate student ratings from student_ratings
UPDATE student_profiles sp
SET 
  rating_average = (
    SELECT COALESCE(AVG(rating::NUMERIC), 0)
    FROM student_ratings
    WHERE student_id = sp.id
  ),
  rating_count = (
    SELECT COUNT(*)
    FROM student_ratings
    WHERE student_id = sp.id
  );
```

6. Click **Run** (or press Cmd/Ctrl + Enter)
7. You should see "Success. No rows returned"

### Step 2: Create Automatic Update Triggers

This ensures ratings are automatically updated whenever students submit new reviews.

**In the same SQL Editor:**
1. Click **New Query**
2. Copy the entire contents of `/supabase/migrations/fix_rating_triggers.sql`
3. Paste it into the SQL Editor
4. Click **Run**
5. You should see "Success. No rows returned"

The SQL creates:
- `update_tutor_rating()` function - Recalculates tutor ratings on INSERT/UPDATE/DELETE
- `update_student_rating()` function - Recalculates student ratings on INSERT/UPDATE/DELETE
- Triggers that automatically call these functions when reviews change

### Step 3: Verify the Fix

**Check in Supabase Dashboard:**
1. Go to **Table Editor**
2. Select `tutor_profiles` table
3. Find your tutor (tutor6)
4. Check the `rating_average` and `rating_count` columns - they should now show the correct values!

**Check in the App:**
1. Refresh the tutor profile page
2. The "Rating Statistics" section should now show:
   - Average Rating: X.X stars
   - Total Reviews: 2

## What Each SQL Does

### recalculate_existing_ratings.sql
- **Purpose:** One-time fix for existing data
- **Action:** Scans all reviews and updates the cached rating statistics
- **When to use:** After reviews were created but ratings weren't updated

### fix_rating_triggers.sql
- **Purpose:** Automatic updates for future reviews
- **Action:** Creates database triggers that run every time a review is added/updated/deleted
- **When to use:** Once, to set up the automatic system

## How It Works Going Forward

After applying both SQL files:

1. **Student submits a review** → BookingReview record created
2. **Trigger fires automatically** → `update_tutor_rating()` function runs
3. **Rating recalculated** → tutor_profiles updated with new average and count
4. **API revalidation** → Next.js cache cleared via `/api/revalidate-ratings`
5. **UI updates** → User sees new rating immediately

## Expected Results

After running both SQL files:

**Before:**
```
Rating Statistics
Average Rating: No ratings yet
Total Reviews: 0
```

**After:**
```
Rating Statistics
Average Rating: 4.5 stars  (or whatever the actual average is)
Total Reviews: 2
```

## Troubleshooting

### If ratings still show 0:
1. Check if reviews exist in `booking_reviews` table
2. Verify the `tutor_id` in reviews matches the tutor's profile id
3. Run the recalculate SQL again
4. Check browser console for errors

### If new reviews don't update automatically:
1. Verify triggers were created (check in SQL Editor: `SELECT * FROM pg_trigger WHERE tgname LIKE 'update_%rating%';`)
2. Check if the revalidation API is working
3. Try manually refreshing the page

## Files Created

- `/supabase/migrations/recalculate_existing_ratings.sql` - One-time fix for existing data
- `/supabase/migrations/fix_rating_triggers.sql` - Automatic triggers for future updates
- This guide: `RATING_STATISTICS_FIX.md`

## Quick Test

After applying both SQL files, test the system:

1. Have a student rate the tutor (give 5 stars)
2. Check the tutor profile page
3. Rating should update automatically without refreshing!
