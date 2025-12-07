# Audio Call Implementation - QuickTutor

## Overview
This document describes the complete audio call system integrated into the QuickTutor platform using LiveKit.

## Features Implemented

### 1. **Color-Coded Login/Signup Themes**
- **Students**: Blue theme
- **Tutors**: Green theme (can switch between Student/Tutor login)
- **Admins**: Orange theme (separate login portal)

### 2. **Audio Call Integration in Classroom**
The audio call system is fully integrated into the existing classroom (`/classroom/[bookingId]`).

#### Flow:
1. **Tutor Initiates Call**
   - Clicks "📞 Start Audio Call" button
   - Booking status changes to `calling`
   - LiveKit token is generated
   - Student sees "Calling..." indicator

2. **Student Auto-Joins**
   - Student sees "📞 Join Audio Call" button (pulsing/animated)
   - Student clicks to join (cannot reject initially)
   - Booking status changes to `connected`
   - Both parties are now in audio call

3. **During Call**
   - Green indicator: "🔊 Audio Call Active"
   - Real-time speech recognition monitors for inappropriate words
   - Timer continues to count down
   - Both parties can send text messages

### 3. **Safety Guard System**
- **Speech Recognition**: Monitors audio for inappropriate words
- **Bad Words List**: `['stupid', 'idiot', 'shut up', 'hate', 'fuck', 'shit', 'damn', 'bitch', 'ass', 'dumb', 'loser', 'ugly', 'kill', 'die']`
- **Alert Modal**: When inappropriate language is detected:
  - Shows "⚠️ Safety Alert" modal
  - Displays the detected word
  - Options: "End Call & Report" (Red) or "Ignore" (Gray)
  - If "End Call & Report" is clicked:
    - Call ends immediately
    - Report modal opens automatically
    - Tutor still receives full payment

### 4. **Timer & Auto-End**
- **5-Minute Warning**: Alert shown when 5 minutes remain
- **Auto-End**: When timer reaches 0:
  - Class automatically ends
  - Call disconnects
  - Status changes to `completed`
  - System message: "Class has ended automatically (timer expired)"

### 5. **Early End with Full Payment**
- **Student Requests Early End**:
  - Student clicks "Request to End Class Early"
  - System message: "Tutor will still receive full payment"
  - Tutor sees notification with "Approve" or "Reject" buttons
  
- **Tutor Approves**:
  - System message: "Tutor will receive full payment"
  - Tutor can now end the class
  - Payment is already processed (no refund)

- **Student Ends Call Early**:
  - Student clicks "End Call Early"
  - Confirmation: "Tutor will still receive full payment. Report issue?"
  - If yes: Call ends + Report modal opens
  - If no: Call ends without report
  - Tutor gets full payment regardless

### 6. **Report System**
- **Both Parties Can Report**:
  - Student: "Report Tutor" button always visible during class
  - Tutor: "Report Student" button always visible during class
  - Report modal opens with incident details
  - Reports are stored in database for admin review

## Database Schema Changes

Run this SQL in Supabase SQL Editor:

```sql
-- File: supabase/migrations/add_audio_call_status.sql

ALTER TABLE bookings 
ADD COLUMN IF NOT EXISTS call_status TEXT 
CHECK (call_status IN ('not_started', 'calling', 'connected', 'ended', NULL))
DEFAULT 'not_started';

ALTER TABLE bookings
ADD COLUMN IF NOT EXISTS call_started_by UUID REFERENCES profiles(id);

ALTER TABLE bookings
ADD COLUMN IF NOT EXISTS call_started_at TIMESTAMPTZ;

ALTER TABLE bookings
ADD COLUMN IF NOT EXISTS call_ended_at TIMESTAMPTZ;

ALTER TABLE bookings
ADD COLUMN IF NOT EXISTS call_ended_reason TEXT;
```

## API Endpoints

### POST `/api/livekit`
Generates LiveKit access tokens for participants.

**Request Body**:
```json
{
  "roomName": "booking-123",
  "participantName": "John Doe",
  "participantId": "user-uuid"
}
```

**Response**:
```json
{
  "token": "eyJhbGc...",
  "wsUrl": "wss://quick-tutor-web2-fk0yfwfb.livekit.cloud"
}
```

## Environment Variables Required

```env
LIVEKIT_URL=wss://quick-tutor-web2-fk0yfwfb.livekit.cloud
LIVEKIT_API_KEY=APIU8D7cfa4mhg7
LIVEKIT_API_SECRET=i7ljddP6X5o1nGtJAPPKppeZdFceIZDMLvHgn7D7eFzB
```

## Components Modified

1. **`components/ClassroomClient.tsx`**
   - Integrated LiveKit audio room
   - Added call status management
   - Implemented safety guard with speech recognition
   - Added 5-minute warning
   - Handled early end with full payment logic

2. **`app/signup/page.tsx`**
   - Dynamic theme based on role (Blue for Student, Green for Tutor)

3. **`app/login/page.tsx`**
   - Support for `?role=tutor` query param
   - Switch between Student/Tutor login portals

4. **`app/admin/login/page.tsx`**
   - Already had Orange theme

## User Experience

### For Tutors:
1. Start the class
2. Click "Start Audio Call"
3. Wait for student to join
4. Conduct the lesson
5. Approve/reject early end requests
6. End class when timer expires or after approval

### For Students:
1. Wait for tutor to start class
2. See "Calling..." indicator
3. Click "Join Audio Call"
4. Participate in lesson
5. Can request early end (tutor still gets paid)
6. Can end call early with optional report
7. Rate tutor after class ends

## Safety Features

1. **Real-time Monitoring**: Speech recognition continuously monitors for inappropriate language
2. **Immediate Alert**: Safety modal appears instantly when bad words detected
3. **Quick Action**: One-click to end call and report
4. **Full Payment Protection**: Tutor always receives full payment, even if student ends early
5. **Report System**: Both parties can report issues at any time

## Payment Logic

- **Payment is processed when booking is confirmed** (before class starts)
- **No refunds for early ends**: Student ending early does NOT trigger refund
- **Tutor always gets full amount**: Even if class ends after 5 minutes
- **Platform fee**: Already deducted at booking time

## Testing Checklist

- [ ] Run database migration
- [ ] Verify LiveKit credentials in `.env.local`
- [ ] Test tutor starting audio call
- [ ] Test student joining audio call
- [ ] Test speech recognition (say a bad word)
- [ ] Test safety alert modal
- [ ] Test early end request flow
- [ ] Test 5-minute warning
- [ ] Test auto-end when timer expires
- [ ] Test report system for both parties
- [ ] Verify payment remains with tutor on early end

## Next Steps

1. Run the database migration: `supabase/migrations/add_audio_call_status.sql`
2. Restart the dev server: `npm run dev`
3. Test the complete flow with a tutor and student account
4. Monitor speech recognition console logs for debugging

## Notes

- Speech recognition requires HTTPS in production (works on localhost for dev)
- LiveKit room names are based on booking ID: `booking-{bookingId}`
- Safety guard uses browser's native SpeechRecognition API
- Bad words list can be expanded in `ClassroomClient.tsx`

