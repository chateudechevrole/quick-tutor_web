# Supabase Migration Instructions

## Problem
You're seeing errors:
- "Could not find the 'specialization' column of 'tutor_profiles'"
- "Could not find the 'english_level' column of 'student_profiles'"

This means the database columns haven't been created yet.

## Solution: Run the Migration

### Step 1: Open Supabase Dashboard
1. Go to https://supabase.com/dashboard
2. Select your project (tcobmkiexginhdgukyrw)

### Step 2: Open SQL Editor
1. Click "SQL Editor" in the left sidebar
2. Click "New query"

### Step 3: Copy and Run the Migration
Copy the entire SQL script from `supabase/migrations/update_to_english_speaking_platform.sql` and paste it into the SQL Editor, then click "Run".

### Step 4: Verify the Migration
After running, verify the columns were created by running this query:

```sql
-- Check if columns exist
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'tutor_profiles' 
  AND column_name IN ('specialization');

SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'student_profiles' 
  AND column_name IN ('english_level');

SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'bookings' 
  AND column_name IN ('session_type');
```

If you see the columns listed, the migration was successful!

### Step 5: Clear Schema Cache (if needed)
If you still see errors after running the migration:
1. In Supabase Dashboard, go to "Settings" → "API"
2. Scroll down and click "Clear cache" or refresh the page
3. Restart your Next.js dev server

## Quick Fix SQL (Copy this entire block)

```sql
-- Quick Migration Script
-- Add missing columns

ALTER TABLE tutor_profiles 
ADD COLUMN IF NOT EXISTS specialization TEXT;

ALTER TABLE student_profiles 
ADD COLUMN IF NOT EXISTS english_level TEXT;

ALTER TABLE bookings 
ADD COLUMN IF NOT EXISTS session_type TEXT;

-- Update existing bookings
UPDATE bookings 
SET subject = 'English Speaking' 
WHERE subject IS NULL OR subject = '';

-- Verify
SELECT 'tutor_profiles.specialization' as column_check, 
       EXISTS (
         SELECT 1 FROM information_schema.columns 
         WHERE table_name = 'tutor_profiles' AND column_name = 'specialization'
       ) as exists;

SELECT 'student_profiles.english_level' as column_check,
       EXISTS (
         SELECT 1 FROM information_schema.columns 
         WHERE table_name = 'student_profiles' AND column_name = 'english_level'
       ) as exists;

SELECT 'bookings.session_type' as column_check,
       EXISTS (
         SELECT 1 FROM information_schema.columns 
         WHERE table_name = 'bookings' AND column_name = 'session_type'
       ) as exists;
```

