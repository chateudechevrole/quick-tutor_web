-- Verification Script: Check if columns exist
-- Run this in Supabase SQL Editor to verify the columns were created

-- Check tutor_profiles.specialization
SELECT 
  'tutor_profiles.specialization' as column_name,
  EXISTS (
    SELECT 1 
    FROM information_schema.columns 
    WHERE table_schema = 'public' 
      AND table_name = 'tutor_profiles' 
      AND column_name = 'specialization'
  ) as column_exists;

-- Check student_profiles.english_level
SELECT 
  'student_profiles.english_level' as column_name,
  EXISTS (
    SELECT 1 
    FROM information_schema.columns 
    WHERE table_schema = 'public' 
      AND table_name = 'student_profiles' 
      AND column_name = 'english_level'
  ) as column_exists;

-- Check bookings.session_type
SELECT 
  'bookings.session_type' as column_name,
  EXISTS (
    SELECT 1 
    FROM information_schema.columns 
    WHERE table_schema = 'public' 
      AND table_name = 'bookings' 
      AND column_name = 'session_type'
  ) as column_exists;

-- Show all columns in tutor_profiles
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_schema = 'public' 
  AND table_name = 'tutor_profiles'
ORDER BY ordinal_position;

-- Show all columns in student_profiles
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_schema = 'public' 
  AND table_name = 'student_profiles'
ORDER BY ordinal_position;


