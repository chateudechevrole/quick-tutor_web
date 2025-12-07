# Fix Supabase Schema Cache Issue

## Problem
You're seeing errors:
- "Could not find the 'specialization' column of 'tutor_profiles' in the schema cache"
- "Could not find the 'english_level' column of 'student_profiles' in the schema cache"

This means the columns exist in the database, but Supabase's PostgREST API (which your app uses) has a cached schema that doesn't include them yet.

## Solution Steps

### Step 1: Verify Columns Exist
Run this in Supabase SQL Editor:

```sql
-- Quick verification
SELECT column_name 
FROM information_schema.columns 
WHERE table_name = 'tutor_profiles' 
  AND column_name = 'specialization';

SELECT column_name 
FROM information_schema.columns 
WHERE table_name = 'student_profiles' 
  AND column_name = 'english_level';
```

If these return rows, the columns exist. If not, run the migration first.

### Step 2: Run the Fix Script
Run `supabase/migrations/fix_schema_cache.sql` in Supabase SQL Editor. This will:
- Verify columns exist
- Add them if missing
- Show verification status

### Step 3: Force Schema Cache Refresh

**Option A: Wait (Easiest)**
- Supabase's schema cache refreshes automatically every 1-2 minutes
- Wait 2-3 minutes, then refresh your browser

**Option B: Restart Supabase Project (Recommended)**
1. Go to Supabase Dashboard
2. Click **Settings** (gear icon)
3. Go to **Infrastructure** or **General**
4. Click **Restart Project** or **Pause/Resume**
5. Wait 1-2 minutes for restart
6. Refresh your browser

**Option C: Clear Browser Cache**
1. Hard refresh: `Cmd+Shift+R` (Mac) or `Ctrl+Shift+R` (Windows)
2. Or clear browser cache completely
3. Restart your Next.js dev server

### Step 4: Restart Your Dev Server
```bash
# Stop the server (Ctrl+C)
# Then restart
npm run dev
```

### Step 5: Test
1. Go to `/tutor/profile` - should work now
2. Go to `/student/profile` - should work now

## If Still Not Working

### Check RLS Policies
Make sure RLS policies allow reading these columns:

```sql
-- Verify RLS is working
SELECT * FROM tutor_profiles LIMIT 1;
SELECT * FROM student_profiles LIMIT 1;
```

### Manual Column Check
Run this to see ALL columns in your tables:

```sql
-- See all tutor_profiles columns
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_schema = 'public' 
  AND table_name = 'tutor_profiles'
ORDER BY ordinal_position;

-- See all student_profiles columns
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_schema = 'public' 
  AND table_name = 'student_profiles'
ORDER BY ordinal_position;
```

### Last Resort: Explicit Column Selection
If cache won't refresh, temporarily modify the profile pages to explicitly select columns (but this is a workaround):

```typescript
// Instead of select('*')
.select('id, bio, hourly_rate, is_online, rating_average, rating_count, specialization')
```

But this shouldn't be necessary - the cache should refresh automatically.


