-- ============================================================
-- IMPORTANT: Run this in the CORRECT Supabase project!
-- Your project URL: https://tcobmkiexginhdgukyrw.supabase.co
-- ============================================================
-- 
-- Steps:
-- 1. Go to https://supabase.com/dashboard
-- 2. Select the project: tcobmkiexginhdgukyrw
-- 3. Go to SQL Editor
-- 4. Copy and paste this entire file
-- 5. Click "Run"
-- ============================================================

-- 1. Add specialization column to tutor_profiles (as TEXT array for multiple selections)
ALTER TABLE tutor_profiles 
ADD COLUMN IF NOT EXISTS specialization TEXT[];

-- If the column already exists as TEXT, convert it to TEXT[]
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
      AND table_name = 'tutor_profiles' 
      AND column_name = 'specialization'
      AND data_type = 'text'
  ) THEN
    -- Convert existing TEXT values to TEXT[] arrays
    ALTER TABLE tutor_profiles 
    ALTER COLUMN specialization TYPE TEXT[] 
    USING CASE 
      WHEN specialization IS NULL THEN NULL
      WHEN specialization = '' THEN NULL
      ELSE ARRAY[specialization]
    END;
  END IF;
END $$;

-- 2. Add english_level column to student_profiles
ALTER TABLE student_profiles 
ADD COLUMN IF NOT EXISTS english_level TEXT;

-- 3. Add session_type column to bookings
ALTER TABLE bookings 
ADD COLUMN IF NOT EXISTS session_type TEXT;

-- 4. Set default subject to "English Speaking" for existing bookings
UPDATE bookings 
SET subject = 'English Speaking' 
WHERE subject IS NULL OR subject = '';

-- 5. Verify the columns were added
SELECT 
  'tutor_profiles.specialization' as column_check,
  CASE 
    WHEN EXISTS (
      SELECT 1 FROM information_schema.columns 
      WHERE table_schema = 'public' 
        AND table_name = 'tutor_profiles' 
        AND column_name = 'specialization'
    ) THEN '✅ EXISTS'
    ELSE '❌ MISSING'
  END as status
UNION ALL
SELECT 
  'student_profiles.english_level' as column_check,
  CASE 
    WHEN EXISTS (
      SELECT 1 FROM information_schema.columns 
      WHERE table_schema = 'public' 
        AND table_name = 'student_profiles' 
        AND column_name = 'english_level'
    ) THEN '✅ EXISTS'
    ELSE '❌ MISSING'
  END as status
UNION ALL
SELECT 
  'bookings.session_type' as column_check,
  CASE 
    WHEN EXISTS (
      SELECT 1 FROM information_schema.columns 
      WHERE table_schema = 'public' 
        AND table_name = 'bookings' 
        AND column_name = 'session_type'
    ) THEN '✅ EXISTS'
    ELSE '❌ MISSING'
  END as status;

-- 6. Add helpful comments
COMMENT ON COLUMN tutor_profiles.specialization IS 'Array of English specializations: Conversational, Business English, IELTS Prep, or MUET Prep (tutors can select multiple)';
COMMENT ON COLUMN student_profiles.english_level IS 'Student English level: Beginner, Intermediate, or Advanced';
COMMENT ON COLUMN bookings.session_type IS 'Type of English speaking session';

