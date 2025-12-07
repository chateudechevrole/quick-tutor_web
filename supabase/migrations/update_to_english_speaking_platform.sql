-- Migration: Update to English Speaking Practice Platform
-- Run this in your Supabase SQL Editor

-- 1. Add new columns to tutor_profiles (if they don't exist)
ALTER TABLE tutor_profiles 
ADD COLUMN IF NOT EXISTS specialization TEXT;

-- 2. Add new columns to student_profiles (if they don't exist)
ALTER TABLE student_profiles 
ADD COLUMN IF NOT EXISTS english_level TEXT;

-- 3. Add new column to bookings (if it doesn't exist)
ALTER TABLE bookings 
ADD COLUMN IF NOT EXISTS session_type TEXT;

-- 4. Set default subject to "English Speaking" for existing bookings
UPDATE bookings 
SET subject = 'English Speaking' 
WHERE subject IS NULL OR subject = '';

-- 5. Create subscriptions table (if it doesn't exist) - for future use
CREATE TABLE IF NOT EXISTS subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('active', 'cancelled', 'expired')),
  plan_type TEXT NOT NULL CHECK (plan_type IN ('monthly', 'yearly')),
  payment_reference TEXT,
  current_period_end TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Create indexes for subscriptions (if they don't exist)
CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id ON subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_status ON subscriptions(status);

-- 7. Enable RLS on subscriptions (if not already enabled)
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

-- 8. Drop existing RLS policies on subscriptions if they exist, then recreate
DROP POLICY IF EXISTS "Users can view own subscriptions" ON subscriptions;
DROP POLICY IF EXISTS "Users can insert own subscriptions" ON subscriptions;
DROP POLICY IF EXISTS "Users can update own subscriptions" ON subscriptions;

-- Policy: Users can view their own subscriptions
CREATE POLICY "Users can view own subscriptions"
  ON subscriptions FOR SELECT
  USING (auth.uid() = user_id);

-- Policy: Users can insert their own subscriptions (via API)
CREATE POLICY "Users can insert own subscriptions"
  ON subscriptions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Policy: Users can update their own subscriptions
CREATE POLICY "Users can update own subscriptions"
  ON subscriptions FOR UPDATE
  USING (auth.uid() = user_id);

-- 9. Optional: Add comments to document the changes
COMMENT ON COLUMN tutor_profiles.specialization IS 'English specialization: Conversational, Business English, IELTS Prep, or MUET Prep';
COMMENT ON COLUMN student_profiles.english_level IS 'Student English level: Beginner, Intermediate, or Advanced';
COMMENT ON COLUMN bookings.session_type IS 'Type of English speaking session: Conversation Practice, Pronunciation, Grammar, Business English, IELTS Prep, or MUET Prep';
COMMENT ON COLUMN bookings.subject IS 'Deprecated: Always set to "English Speaking" for English speaking practice platform';

