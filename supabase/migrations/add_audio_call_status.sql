-- Add audio call status to bookings table
-- Run this in Supabase SQL Editor

-- 1. Add call_status column
ALTER TABLE bookings 
ADD COLUMN IF NOT EXISTS call_status TEXT 
CHECK (call_status IN ('not_started', 'calling', 'connected', 'ended', NULL))
DEFAULT 'not_started';

-- 2. Add call_started_by column (to track who initiated the call)
ALTER TABLE bookings
ADD COLUMN IF NOT EXISTS call_started_by UUID REFERENCES profiles(id);

-- 3. Add call_started_at timestamp
ALTER TABLE bookings
ADD COLUMN IF NOT EXISTS call_started_at TIMESTAMPTZ;

-- 4. Add call_ended_at timestamp
ALTER TABLE bookings
ADD COLUMN IF NOT EXISTS call_ended_at TIMESTAMPTZ;

-- 5. Add call_ended_reason (normal, early_end_student, inappropriate_content, etc.)
ALTER TABLE bookings
ADD COLUMN IF NOT EXISTS call_ended_reason TEXT;

-- 6. Add helpful comments
COMMENT ON COLUMN bookings.call_status IS 'Audio call status: not_started, calling, connected, or ended';
COMMENT ON COLUMN bookings.call_started_by IS 'User ID who initiated the audio call (usually tutor)';
COMMENT ON COLUMN bookings.call_started_at IS 'Timestamp when the audio call was initiated';
COMMENT ON COLUMN bookings.call_ended_at IS 'Timestamp when the audio call ended';
COMMENT ON COLUMN bookings.call_ended_reason IS 'Reason for call ending: normal, early_end_student, inappropriate_content, technical_issue, etc.';

-- 7. Verify columns were added
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'bookings' 
  AND column_name IN ('call_status', 'call_started_by', 'call_started_at', 'call_ended_at', 'call_ended_reason')
ORDER BY column_name;

