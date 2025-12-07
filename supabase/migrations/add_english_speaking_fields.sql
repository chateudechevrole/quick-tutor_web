-- Migration: Add English Speaking Platform Fields
-- This migration adds new columns for the English Speaking Practice Platform pivot

-- 1. Add new columns to tutor_profiles
ALTER TABLE tutor_profiles 
ADD COLUMN IF NOT EXISTS specialization TEXT;

-- 2. Add new columns to student_profiles
ALTER TABLE student_profiles 
ADD COLUMN IF NOT EXISTS english_level TEXT;

-- 3. Add new column to bookings
ALTER TABLE bookings 
ADD COLUMN IF NOT EXISTS session_type TEXT;

-- 4. Set default subject to "English Speaking" for existing bookings
UPDATE bookings SET subject = 'English Speaking' WHERE subject IS NULL;

-- 5. Create subscriptions table for premium features
CREATE TABLE IF NOT EXISTS subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('active', 'cancelled', 'expired')),
  plan_type TEXT NOT NULL CHECK (plan_type IN ('monthly', 'yearly')),
  payment_reference TEXT, -- Changed from stripe_subscription_id for payment simulation
  current_period_end TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Create index on subscriptions for faster lookups
CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id ON subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_status ON subscriptions(status);

-- 7. Add RLS policies for subscriptions
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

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

