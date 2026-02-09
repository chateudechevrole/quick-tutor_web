-- Migration: Add audio_channel_id to bookings table
-- Purpose: Store explicit audio channel identifier for booking sessions
-- Note: Current implementation uses LiveKit room-based routing
-- This migration adds the field for data dictionary completeness
-- Created: January 6, 2026

-- 1. Add audio_channel_id column
ALTER TABLE bookings 
ADD COLUMN IF NOT EXISTS audio_channel_id TEXT;

-- 2. Add index for fast lookups
CREATE INDEX IF NOT EXISTS idx_bookings_audio_channel ON bookings(audio_channel_id);

-- 3. Add helpful comment
COMMENT ON COLUMN bookings.audio_channel_id IS 'Unique audio channel identifier for the booking session (LiveKit room name or similar)';

-- 4. Create function to auto-generate audio_channel_id
CREATE OR REPLACE FUNCTION generate_audio_channel_id()
RETURNS TRIGGER AS $$
BEGIN
  -- Generate channel ID if not provided: booking_{booking_id}_{timestamp}
  IF NEW.audio_channel_id IS NULL THEN
    NEW.audio_channel_id := 'channel_' || 
                           substring(NEW.id::text from 1 for 8) || 
                           '_' || 
                           extract(epoch from NOW())::bigint::text;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 5. Create trigger to auto-generate channel ID on insert
DROP TRIGGER IF EXISTS generate_audio_channel_trigger ON bookings;
CREATE TRIGGER generate_audio_channel_trigger
  BEFORE INSERT ON bookings
  FOR EACH ROW
  EXECUTE FUNCTION generate_audio_channel_id();

-- 6. Backfill existing bookings with generated channel IDs
UPDATE bookings 
SET audio_channel_id = 'channel_' || 
                       substring(id::text from 1 for 8) || 
                       '_legacy'
WHERE audio_channel_id IS NULL 
  AND status IN ('accepted', 'in_progress', 'completed');

-- 7. Verify the column was added
SELECT 
  column_name, 
  data_type,
  is_nullable
FROM information_schema.columns 
WHERE table_name = 'bookings' 
  AND column_name = 'audio_channel_id';

-- ARCHITECTURAL NOTE:
-- ===================
-- The current QuickTutor implementation uses LiveKit's room-based architecture
-- where rooms are dynamically created using the booking ID as the room name.
-- This audio_channel_id field provides an explicit identifier that can be used
-- for future integrations (Agora, Twilio, etc.) or for mapping to LiveKit rooms.
--
-- LiveKit Integration:
-- - Room Name Format: `booking-{booking_id}`
-- - Token Generation: /api/livekit/route.ts
-- - Client Connection: LiveKit React Components
--
-- This field ensures the data model supports both current and future implementations.
