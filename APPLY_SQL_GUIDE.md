# 🔧 Quick Fix Guide - Apply SQL to Supabase

## 📋 What You Need to Do

You need to run **2 SQL files** in the Supabase Dashboard SQL Editor:

---

## ⚡ Step-by-Step Instructions

### 1️⃣ Open Supabase Dashboard

Go to: https://supabase.com/dashboard

- Select your project: **quicktutor**
- Click on **SQL Editor** (left sidebar, looks like `</>`)

---

### 2️⃣ Run First SQL - Fix Existing Ratings

Click **"New Query"** button

Copy and paste this:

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

Click **"RUN"** (or press Cmd+Enter / Ctrl+Enter)

✅ Expected result: "Success. No rows returned"

---

### 3️⃣ Run Second SQL - Create Auto-Update Triggers

Click **"New Query"** button again

**Copy the entire file:** `/supabase/migrations/fix_rating_triggers.sql`
(The file you have open in VS Code right now - lines 1-90)

Paste it into the SQL Editor

Click **"RUN"**

✅ Expected result: "Success. No rows returned"

---

## 🎉 Done!

Now refresh your tutor profile page and you should see:

**Before:**
```
Rating Statistics
Average Rating: No ratings yet
Total Reviews: 0
```

**After:**
```
Rating Statistics
Average Rating: 4.5 ⭐
Total Reviews: 2
```

---

### 4️⃣ (Optional) Verify the Fix Worked

Click **"New Query"** again

Copy and paste the **QUERY 1** from `/supabase/migrations/simple_verify.sql`:

```sql
SELECT 
  p.full_name as tutor_name,
  COUNT(br.id) as actual_review_count,
  COALESCE(AVG(br.rating::NUMERIC), 0) as calculated_average,
  tp.rating_count as stored_count,
  tp.rating_average as stored_average,
  CASE 
    WHEN COUNT(br.id) = tp.rating_count THEN '✅ Match'
    ELSE '❌ Mismatch'
  END as status
FROM tutor_profiles tp
LEFT JOIN profiles p ON p.id = tp.id
LEFT JOIN booking_reviews br ON br.tutor_id = tp.id
GROUP BY tp.id, p.full_name, tp.rating_count, tp.rating_average
ORDER BY actual_review_count DESC;
```

Click **"RUN"**

✅ You should see all tutors with their review counts and the status column showing "✅ Match"

---

## 🔄 Future Updates

From now on, whenever a student rates a tutor:
1. Rating is saved ✅
2. Trigger runs automatically 🔄
3. Rating statistics update instantly ⚡
4. Page cache clears 🗑️
5. New rating shows immediately 🎯

No manual intervention needed!

---

## 🆘 Need Help?

If ratings still show 0 after running both SQL files:
1. Check browser console for errors
2. Hard refresh the page (Cmd+Shift+R / Ctrl+Shift+R)
3. Check if reviews exist in the database (Table Editor → booking_reviews)
