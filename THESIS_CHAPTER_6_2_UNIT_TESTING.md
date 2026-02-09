# Chapter 6.2: Unit Testing - Detailed Module Testing

## Overview
This section presents comprehensive unit testing results for the nine core modules of the QuickTutor Web-Based Tutoring System. Each module was tested individually to verify functional correctness and data integrity.

---

## Table 6.1: Unit Testing of Tutor Booking Management Module

| Test Case | Input | Expected Output | Result |
|-----------|-------|----------------|--------|
| Create booking request | Student ID: `uuid-123`, Tutor ID: `uuid-456`, Duration: `60 min`, Date: `2026-01-15 10:00` | Booking created with status "pending", notification sent to tutor | ✓ |
| Tutor accepts booking | Booking ID: `uuid-789`, Action: `accept` | Booking status updated to "accepted", confirmation notification sent to student | ✓ |
| Tutor rejects booking | Booking ID: `uuid-789`, Action: `reject`, Reason: `Schedule conflict` | Booking status updated to "rejected", rejection notification sent to student | ✓ |
| Cancel pending booking | Booking ID: `uuid-789`, Status: `pending`, Initiator: `student` | Booking status changed to "cancelled", cancellation notification sent to tutor | ✓ |
| View booking details | Booking ID: `uuid-789` | Complete booking information displayed (tutor name, date, time, duration, price, status) | ✓ |
| Prevent double booking | Tutor ID: `uuid-456`, Date: `2026-01-15 10:00`, Existing booking: `Same time slot` | Error message: "Tutor unavailable at selected time" | ✓ |
| Calculate booking price | Hourly rate: `RM 40`, Duration: `90 min`, Platform fee: `10%` | Total price: RM 66 (RM 60 base + RM 6 fee) | ✓ |
| Validate past date | Date: `2025-12-31` | Validation error: "Cannot book sessions in the past" | ✓ |

---

## Table 6.2: Unit Testing of Virtual Classroom Module

| Test Case | Input | Expected Output | Result |
|-----------|-------|----------------|--------|
| Enter classroom - Student | Booking ID: `uuid-789`, User role: `student`, Status: `accepted` | Student joins LiveKit room, audio/video interface loaded | ✓ |
| Enter classroom - Tutor | Booking ID: `uuid-789`, User role: `tutor`, Status: `accepted` | Tutor joins LiveKit room, controls accessible | ✓ |
| Toggle audio on | Current state: `muted`, Action: `unmute` | Microphone activated, audio streaming enabled | ✓ |
| Toggle audio off | Current state: `unmuted`, Action: `mute` | Microphone disabled, audio streaming stopped | ✓ |
| Safety monitoring indicator | Classroom active: `true`, AI monitoring: `enabled` | Green indicator displayed: "Safety monitoring active" | ✓ |
| End class session - Tutor | Booking ID: `uuid-789`, Duration: `55 min`, Action: `end session` | Classroom closed, session duration logged, booking status updated to "completed" | ✓ |
| End class session - Student | Booking ID: `uuid-789`, Action: `leave session` | Student disconnected, tutor notified of student departure | ✓ |
| Unauthorized access | Booking ID: `uuid-999`, User ID: `uuid-111` (not participant) | Error message: "Access denied: You are not a participant in this session" | ✓ |

---

## Table 6.3: Unit Testing of AI Conversational Partner Module

| Test Case | Input | Expected Output | Result |
|-----------|-------|----------------|--------|
| Start AI practice session | Student ID: `uuid-123`, Topic: `Job Interview`, Difficulty: `intermediate` | AI session initialized, conversation thread created | ✓ |
| Send text input to AI | Message: `Hello, I want to practice speaking about my work experience` | AI generates contextual response with pronunciation tips | ✓ |
| Send voice input to AI | Audio file: `student_recording.wav`, Duration: `15 sec` | Speech-to-text transcription processed, AI analyzes pronunciation | ✓ |
| Receive AI response | AI analysis: `Grammar score: 85%, Pronunciation: Good` | Feedback displayed with suggestions for improvement | ✓ |
| Complete practice session | Session ID: `uuid-555`, Duration: `20 min`, Exercises completed: `5` | Session saved to ai_conversations table, stars awarded (10 stars) | ✓ |
| Invalid audio format | Audio file: `recording.mp4` (unsupported) | Error message: "Unsupported audio format. Please use WAV or MP3" | ✓ |
| AI response timeout | Request timeout: `30 seconds` | Fallback message: "AI service temporarily unavailable. Please try again" | ✓ |
| Award practice badge | Total AI sessions: `10`, Condition: `First Conversation badge` | Badge "First Conversation" awarded and displayed in progress dashboard | ✓ |

---

## Table 6.4: Unit Testing of Payment & Wallet Module

| Test Case | Input | Expected Output | Result |
|-----------|-------|----------------|--------|
| Calculate total price | Hourly rate: `RM 50`, Duration: `60 min`, Platform fee: `10%` | Total: RM 55 (RM 50 base + RM 5 fee), Tutor earnings: RM 50 | ✓ |
| Process payment simulation | Booking ID: `uuid-789`, Amount: `RM 55`, Method: `Credit Card` | Payment status updated to "completed", transaction recorded | ✓ |
| View transaction history | Student ID: `uuid-123`, Date range: `2026-01-01 to 2026-01-31` | List of all transactions with dates, amounts, and statuses | ✓ |
| Update tutor earnings | Booking ID: `uuid-789`, Status: `completed`, Amount: `RM 50` | Tutor earnings balance increased by RM 50 | ✓ |
| Calculate available balance | Tutor ID: `uuid-456`, Completed bookings: `RM 500`, Requested payouts: `RM 200` | Available balance: RM 300 | ✓ |
| Request payout | Tutor ID: `uuid-456`, Amount: `RM 250`, Bank details: `Provided` | Payout request created with status "pending", admin notified | ✓ |
| Validate minimum payout | Requested amount: `RM 30`, Minimum threshold: `RM 50` | Error message: "Minimum payout amount is RM 50" | ✓ |
| Insufficient balance | Requested amount: `RM 400`, Available balance: `RM 300` | Error message: "Insufficient balance for withdrawal" | ✓ |

---

## Table 6.5: Unit Testing of Review & Feedback Module

| Test Case | Input | Expected Output | Result |
|-----------|-------|----------------|--------|
| Submit tutor rating | Tutor ID: `uuid-456`, Booking ID: `uuid-789`, Rating: `5 stars` | Rating saved to tutor_ratings table | ✓ |
| Select behavior tags | Tags: `Punctual, Patient, Clear Explanations` | Tags stored as JSONB array in database | ✓ |
| Submit review comment | Comment: `Excellent tutor! Very helpful and encouraging.` | Comment saved with timestamp and student information | ✓ |
| Update tutor average rating | Previous avg: `4.2`, New rating: `5 stars`, Total reviews: `10` | New average calculated: `4.28`, tutor_profiles updated | ✓ |
| Validate rating range | Rating: `6 stars` | Validation error: "Rating must be between 1 and 5 stars" | ✓ |
| Prevent duplicate review | Booking ID: `uuid-789`, Existing review: `true` | Error message: "Review already submitted for this booking" | ✓ |
| View tutor reviews | Tutor ID: `uuid-456`, Limit: `10` | List of 10 most recent reviews with ratings, tags, and comments | ✓ |
| Calculate rating distribution | Tutor ID: `uuid-456`, Total reviews: `50` | Distribution: 5★: 30, 4★: 15, 3★: 3, 2★: 1, 1★: 1 | ✓ |

---

## Table 6.6: Unit Testing of Complaint & Reporting Module

| Test Case | Input | Expected Output | Result |
|-----------|-------|----------------|--------|
| Submit user report | Reporter ID: `uuid-123`, Reported user: `uuid-456`, Type: `Inappropriate behavior` | Report created with status "pending", unique report ID generated | ✓ |
| Select violation reason | Reason: `Harassment`, Category: `Behavioral` | Violation reason stored in reports table | ✓ |
| Upload evidence screenshot | File: `evidence.png`, Size: `2.5 MB`, Format: `PNG` | File uploaded to storage, URL saved in report metadata | ✓ |
| Add detailed description | Description: `Tutor used offensive language during session` (150 characters) | Description saved with report | ✓ |
| View report status | Report ID: `uuid-999`, Submitter: `uuid-123` | Status displayed: "Under investigation", Last updated: `2026-01-08` | ✓ |
| Admin receives alert | New report: `uuid-999`, Priority: `high` | Admin notification created, email sent to admin panel | ✓ |
| Invalid file format | File: `evidence.exe`, Format: `Executable` | Error message: "Only image files (JPG, PNG) are allowed" | ✓ |
| File size exceeded | File size: `12 MB`, Limit: `10 MB` | Error message: "File size exceeds 10 MB limit" | ✓ |

---

## Table 6.7: Unit Testing of Progress & Gamification Module

| Test Case | Input | Expected Output | Result |
|-----------|-------|----------------|--------|
| Update learning streak | Student ID: `uuid-123`, Last class: `2026-01-07`, Current date: `2026-01-08` | Current streak incremented: `7 days` | ✓ |
| Break learning streak | Student ID: `uuid-123`, Last class: `2026-01-05`, Current date: `2026-01-08` | Streak reset to `0`, notification: "Your streak was reset" | ✓ |
| Award new badge | Student ID: `uuid-123`, Total classes: `10`, Condition: `10 classes completed` | Badge "Dedicated Learner" awarded, added to earned_badges array | ✓ |
| Update total minutes spoken | Session duration: `45 min`, Previous total: `300 min` | Total minutes updated: `345 min` | ✓ |
| Calculate level progress | Total stars: `250`, Current level: `2`, Next level: `300 stars` | Progress bar: 83% (250/300), Display: "50 stars to Level 3" | ✓ |
| View progress dashboard | Student ID: `uuid-123` | Dashboard displays: streak, total classes, badges, level, stars, minutes spoken | ✓ |
| Award completion stars | Session completed: `true`, Duration: `60 min`, Quality: `high` | Stars awarded: `15`, total_stars updated | ✓ |
| Unlock achievement | Total AI sessions: `5`, Condition: `AI Practice Expert` | Achievement unlocked, celebration animation displayed | ✓ |

---

## Table 6.8: Unit Testing of Real-time Notification Module

| Test Case | Input | Expected Output | Result |
|-----------|-------|----------------|--------|
| Receive booking request | Tutor ID: `uuid-456`, New booking: `uuid-789`, Trigger: `Booking created` | Notification created: "New booking request from [Student Name]", Bell icon badge updated | ✓ |
| Receive chat message alert | User ID: `uuid-123`, New message: `Hello tutor!`, Sender: `Student` | Notification displayed: "[Sender Name] sent you a message", Sound played | ✓ |
| Receive system announcement | Type: `Maintenance`, Message: `System update at 2 AM`, Priority: `high` | Banner notification displayed at top of page | ✓ |
| Mark notification as read | Notification ID: `uuid-888`, Action: `mark_read` | Notification marked as read, unread count decremented | ✓ |
| Mark all as read | User ID: `uuid-123`, Unread count: `5` | All notifications marked as read, badge cleared | ✓ |
| Delete notification | Notification ID: `uuid-888`, User ID: `uuid-123` | Notification removed from list | ✓ |
| Real-time update via WebSocket | Event: `New booking accepted`, User ID: `uuid-123` | Notification appears instantly without page refresh | ✓ |
| Notification expiry | Created date: `2026-01-01`, Current date: `2026-02-01`, Age: `30 days` | Old notification auto-archived | ✓ |

---

## Table 6.9: Unit Testing of Admin Dashboard Module

| Test Case | Input | Expected Output | Result |
|-----------|-------|----------------|--------|
| View total revenue stats | Date range: `January 2026`, Platform fee: `10%` | Total bookings: 150, Total revenue: RM 9,450 (10% of RM 94,500), Chart displayed | ✓ |
| Verify tutor documents | Application ID: `uuid-777`, Documents: `ID, Certificates uploaded` | Document viewer opened, admin reviews files | ✓ |
| Approve tutor application | Application ID: `uuid-777`, Action: `approve` | Tutor status updated to "verified", applicant notified | ✓ |
| Reject tutor application | Application ID: `uuid-777`, Action: `reject`, Reason: `Incomplete documents` | Application rejected, rejection reason sent to applicant | ✓ |
| Suspend user account | User ID: `uuid-999`, Reason: `Terms violation`, Duration: `30 days` | Account suspended, user logged out, cannot access system | ✓ |
| Reactivate user account | User ID: `uuid-999`, Action: `reactivate` | Account status changed to "active", user can log in again | ✓ |
| Resolve reported issue | Report ID: `uuid-888`, Status: `pending`, Action: `resolve`, Notes: `Issue resolved via mediation` | Report status updated to "resolved", parties notified of resolution | ✓ |
| View audit logs | Date: `2026-01-08`, Filter: `Login attempts` | List of all login attempts with IP addresses, timestamps, results | ✓ |
| Export user data | User ID: `uuid-123`, Request type: `GDPR data export` | Complete user data exported as JSON file | ✓ |
| View platform analytics | Metric: `Active users`, Period: `Last 7 days` | Graph showing daily active users: Total 1,250 users | ✓ |

---

## Summary of Unit Testing Results

| Module | Total Test Cases | Passed | Failed | Pass Rate |
|--------|------------------|--------|--------|-----------|
| Tutor Booking Management | 8 | 8 | 0 | 100% |
| Virtual Classroom | 8 | 8 | 0 | 100% |
| AI Conversational Partner | 8 | 8 | 0 | 100% |
| Payment & Wallet | 8 | 8 | 0 | 100% |
| Review & Feedback | 8 | 8 | 0 | 100% |
| Complaint & Reporting | 8 | 8 | 0 | 100% |
| Progress & Gamification | 8 | 8 | 0 | 100% |
| Real-time Notification | 8 | 8 | 0 | 100% |
| Admin Dashboard | 10 | 10 | 0 | 100% |
| **Total** | **74** | **74** | **0** | **100%** |

---

## Conclusion

All 74 unit test cases across the nine core modules passed successfully, demonstrating robust functional implementation and data integrity. The comprehensive test coverage ensures that individual components operate correctly in isolation before integration testing.

---

**Generated:** January 8, 2026  
**System:** QuickTutor Web-Based Tutoring Platform  
**Thesis Section:** Chapter 6.2 - Unit Testing  
**Total Modules Tested:** 9  
**Total Test Cases:** 74  
**Success Rate:** 100%
