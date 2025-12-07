-- Fix Schema Cache Issue
-- This script verifies columns exist and forces a schema refresh

-- Step 1: Verify columns exist in the database
SELECT 
  'tutor_profiles.specialization' as check_name,
  CASE 
    WHEN EXISTS (
      SELECT 1 FROM information_schema.columns 
      WHERE table_schema = 'public' 
        AND table_name = 'tutor_profiles' 
        AND column_name = 'specialization'
    ) THEN '✅ EXISTS'
    ELSE '❌ MISSING - Run the migration first!'
  END as status;

SELECT 
  'student_profiles.english_level' as check_name,
  CASE 
    WHEN EXISTS (
      SELECT 1 FROM information_schema.columns 
      WHERE table_schema = 'public' 
        AND table_name = 'student_profiles' 
        AND column_name = 'english_level'
    ) THEN '✅ EXISTS'
    ELSE '❌ MISSING - Run the migration first!'
  END as status;

SELECT 
  'bookings.session_type' as check_name,
  CASE 
    WHEN EXISTS (
      SELECT 1 FROM information_schema.columns 
      WHERE table_schema = 'public' 
        AND table_name = 'bookings' 
        AND column_name = 'session_type'
    ) THEN '✅ EXISTS'
    ELSE '❌ MISSING - Run the migration first!'
  END as status;

-- Step 2: If columns are missing, add them (safe to run multiple times)
DO $$
BEGIN
  -- Add specialization if missing
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
      AND table_name = 'tutor_profiles' 
      AND column_name = 'specialization'
  ) THEN
    ALTER TABLE tutor_profiles ADD COLUMN specialization TEXT;
    RAISE NOTICE 'Added specialization column to tutor_profiles';
  END IF;

  -- Add english_level if missing
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
      AND table_name = 'student_profiles' 
      AND column_name = 'english_level'
  ) THEN
    ALTER TABLE student_profiles ADD COLUMN english_level TEXT;
    RAISE NOTICE 'Added english_level column to student_profiles';
  END IF;

  -- Add session_type if missing
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
      AND table_name = 'bookings' 
      AND column_name = 'session_type'
  ) THEN
    ALTER TABLE bookings ADD COLUMN session_type TEXT;
    RAISE NOTICE 'Added session_type column to bookings';
  END IF;
END $$;

-- Step 3: Force refresh PostgREST schema cache
-- Note: This requires Supabase admin access. If you don't have it, wait 1-2 minutes
-- or restart your Supabase project (Settings → Infrastructure → Restart)

-- Step 4: Verify again
SELECT 
  'Final Verification' as step,
  (SELECT COUNT(*) FROM information_schema.columns 
   WHERE table_schema = 'public' 
     AND table_name = 'tutor_profiles' 
     AND column_name = 'specialization') as specialization_exists,
  (SELECT COUNT(*) FROM information_schema.columns 
   WHERE table_schema = 'public' 
     AND table_name = 'student_profiles' 
     AND column_name = 'english_level') as english_level_exists,
  (SELECT COUNT(*) FROM information_schema.columns 
   WHERE table_schema = 'public' 
     AND table_name = 'bookings' 
     AND column_name = 'session_type') as session_type_exists;


