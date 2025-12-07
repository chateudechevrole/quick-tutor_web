-- Add missing specialization column to tutor_profiles
-- Run this in Supabase SQL Editor

-- Add specialization column if it doesn't exist
ALTER TABLE tutor_profiles 
ADD COLUMN IF NOT EXISTS specialization TEXT;

-- Verify it was added
SELECT 
  'specialization' as column_name,
  CASE 
    WHEN EXISTS (
      SELECT 1 FROM information_schema.columns 
      WHERE table_schema = 'public' 
        AND table_name = 'tutor_profiles' 
        AND column_name = 'specialization'
    ) THEN '✅ ADDED SUCCESSFULLY'
    ELSE '❌ FAILED TO ADD'
  END as status;


