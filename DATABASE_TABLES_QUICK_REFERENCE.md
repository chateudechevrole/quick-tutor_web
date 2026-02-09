# 📋 QuickTutor - Database Tables Quick Reference

**Total Tables:** 13 | **Database:** PostgreSQL (Supabase) | **Last Updated:** January 2, 2026

---

## Table 1: profiles
**Purpose:** Core user accounts for all users

| # | Column Name | Data Type | Key/Constraint | Description |
|---|------------|-----------|----------------|-------------|
| 1 | id | UUID | PRIMARY KEY | User unique identifier |
| 2 | full_name | TEXT | - | User's full name |
| 3 | email | TEXT | UNIQUE, NOT NULL | User's email |
| 4 | role | TEXT | NOT NULL, CHECK | User role (student/tutor/admin) |
| 5 | is_active | BOOLEAN | DEFAULT true | Account active status |
| 6 | avatar_url | TEXT | - | Profile picture URL |
| 7 | created_at | TIMESTAMPTZ | DEFAULT NOW() | Account creation date |
| 8 | updated_at | TIMESTAMPTZ | DEFAULT NOW() | Last update date |

---

## Table 2: tutor_profiles
**Purpose:** Extended tutor information

| # | Column Name | Data Type | Key/Constraint | Description |
|---|------------|-----------|----------------|-------------|
| 1 | id | UUID | PRIMARY KEY, FK | Tutor's user ID |
| 2 | bio | TEXT | - | Biography |
| 3 | subjects | TEXT[] | DEFAULT '{}' | Subjects taught (deprecated) |
| 4 | grades | TEXT[] | DEFAULT '{}' | Grade levels taught |
| 5 | languages | TEXT[] | DEFAULT '{}' | Languages spoken |
| 6 | specialization | TEXT | - | Teaching specialization |
| 7 | hourly_rate | NUMERIC(10, 2) | DEFAULT 0 | Rate per hour (RM) |
| 8 | is_online | BOOLEAN | DEFAULT false | Current online status |
| 9 | rating_average | NUMERIC(3, 2) | DEFAULT 0 | Average rating (0-5) |
| 10 | rating_count | INTEGER | DEFAULT 0 | Number of ratings |
| 11 | ic_url | TEXT | - | ID card document URL |
| 12 | certificate_url | TEXT | - | Certificate document URL |
| 13 | bank_statement_url | TEXT | - | Bank statement URL |
| 14 | verification_status | TEXT | CHECK, DEFAULT 'pending' | Verification status |
| 15 | created_at | TIMESTAMPTZ | DEFAULT NOW() | Profile creation date |
| 16 | updated_at | TIMESTAMPTZ | DEFAULT NOW() | Last update date |

---

## Table 3: student_profiles
**Purpose:** Extended student information

| # | Column Name | Data Type | Key/Constraint | Description |
|---|------------|-----------|----------------|-------------|
| 1 | id | UUID | PRIMARY KEY, FK | Student's user ID |
| 2 | preferred_subjects | TEXT[] | DEFAULT '{}' | Preferred topics (deprecated) |
| 3 | preferred_languages | TEXT[] | DEFAULT '{}' | Preferred languages |
| 4 | english_level | TEXT | - | English proficiency level |
| 5 | grade_level | TEXT | - | Student's grade level |
| 6 | rating_average | NUMERIC(3, 2) | DEFAULT 0 | Behavior rating (0-5) |
| 7 | rating_count | INTEGER | DEFAULT 0 | Number of ratings |
| 8 | created_at | TIMESTAMPTZ | DEFAULT NOW() | Profile creation date |
| 9 | updated_at | TIMESTAMPTZ | DEFAULT NOW() | Last update date |

---

## Table 4: bookings
**Purpose:** Tutoring session bookings

| # | Column Name | Data Type | Key/Constraint | Description |
|---|------------|-----------|----------------|-------------|
| 1 | id | UUID | PRIMARY KEY | Booking unique ID |
| 2 | student_id | UUID | NOT NULL, FK | Student who booked |
| 3 | tutor_id | UUID | NOT NULL, FK | Assigned tutor |
| 4 | status | TEXT | NOT NULL, CHECK, DEFAULT 'pending' | Booking status |
| 5 | subject | TEXT | - | Subject/topic |
| 6 | grade_level | TEXT | - | Grade level |
| 7 | language | TEXT | - | Session language |
| 8 | session_type | TEXT | - | Type of session |
| 9 | start_time | TIMESTAMPTZ | - | Scheduled start time |
| 10 | end_time | TIMESTAMPTZ | - | Scheduled end time |
| 11 | duration_minutes | INTEGER | - | Session duration |
| 12 | tutor_earnings | NUMERIC(10, 2) | DEFAULT 0 | Tutor's earnings (RM) |
| 13 | platform_fee | NUMERIC(10, 2) | DEFAULT 0 | Platform commission (RM) |
| 14 | total_amount | NUMERIC(10, 2) | DEFAULT 0 | Total charge (RM) |
| 15 | payment_status | TEXT | - | Payment confirmation status |
| 16 | payment_method | TEXT | - | Payment method used |
| 17 | early_end_requested | BOOLEAN | DEFAULT false | Early end requested |
| 18 | early_end_approved | BOOLEAN | DEFAULT false | Early end approved |
| 19 | early_end_requested_at | TIMESTAMPTZ | - | Early end request time |
| 20 | call_status | TEXT | CHECK, DEFAULT 'not_started' | Audio call status |
| 21 | call_started_by | UUID | FK | User who started call |
| 22 | call_started_at | TIMESTAMPTZ | - | Call start time |
| 23 | call_ended_at | TIMESTAMPTZ | - | Call end time |
| 24 | call_ended_reason | TEXT | - | Reason for ending call |
| 25 | created_at | TIMESTAMPTZ | DEFAULT NOW() | Booking creation date |

**Status Values:** pending, accepted, rejected, in_progress, completed, cancelled

---

## Table 5: booking_reviews
**Purpose:** Student reviews for tutors

| # | Column Name | Data Type | Key/Constraint | Description |
|---|------------|-----------|----------------|-------------|
| 1 | id | UUID | PRIMARY KEY | Review unique ID |
| 2 | booking_id | UUID | NOT NULL, FK, UNIQUE | Associated booking |
| 3 | student_id | UUID | NOT NULL, FK | Student reviewer |
| 4 | tutor_id | UUID | NOT NULL, FK | Reviewed tutor |
| 5 | rating | INTEGER | NOT NULL, CHECK (1-5) | Star rating |
| 6 | comment | TEXT | - | Written review |
| 7 | behavior_tags | TEXT[] | - | Behavior tags array |
| 8 | created_at | TIMESTAMPTZ | DEFAULT NOW() | Review date |

---

## Table 6: student_ratings
**Purpose:** Tutor ratings for students

| # | Column Name | Data Type | Key/Constraint | Description |
|---|------------|-----------|----------------|-------------|
| 1 | id | UUID | PRIMARY KEY | Rating unique ID |
| 2 | booking_id | UUID | NOT NULL, FK, UNIQUE | Associated booking |
| 3 | tutor_id | UUID | NOT NULL, FK | Tutor who rated |
| 4 | student_id | UUID | NOT NULL, FK | Rated student |
| 5 | rating | INTEGER | NOT NULL, CHECK (1-5) | Behavior rating |
| 6 | behaviors | TEXT[] | DEFAULT '{}' | Behavior tags |
| 7 | created_at | TIMESTAMPTZ | DEFAULT NOW() | Rating date |

---

## Table 7: student_progress
**Purpose:** Student gamification progress

| # | Column Name | Data Type | Key/Constraint | Description |
|---|------------|-----------|----------------|-------------|
| 1 | student_id | UUID | PRIMARY KEY, FK | Student's user ID |
| 2 | total_minutes_spoken | INTEGER | NOT NULL, DEFAULT 0 | Total speaking time |
| 3 | total_classes_completed | INTEGER | NOT NULL, DEFAULT 0 | Total classes |
| 4 | current_streak | INTEGER | NOT NULL, DEFAULT 0 | Consecutive days streak |
| 5 | badges_earned | JSONB | NOT NULL, DEFAULT '[]' | Earned badges array |
| 6 | last_class_date | TIMESTAMPTZ | - | Last class date |
| 7 | created_at | TIMESTAMPTZ | DEFAULT NOW() | Progress start date |
| 8 | updated_at | TIMESTAMPTZ | DEFAULT NOW() | Last update date |

---

## Table 8: messages
**Purpose:** Chat messages in sessions

| # | Column Name | Data Type | Key/Constraint | Description |
|---|------------|-----------|----------------|-------------|
| 1 | id | UUID | PRIMARY KEY | Message unique ID |
| 2 | booking_id | UUID | NOT NULL, FK | Associated booking |
| 3 | sender_id | UUID | FK | Message sender |
| 4 | content | TEXT | NOT NULL | Message text |
| 5 | type | TEXT | NOT NULL, CHECK, DEFAULT 'user' | Message type |
| 6 | created_at | TIMESTAMPTZ | DEFAULT NOW() | Message timestamp |

**Type Values:** user, system

---

## Table 9: reports
**Purpose:** Safety reports and complaints

| # | Column Name | Data Type | Key/Constraint | Description |
|---|------------|-----------|----------------|-------------|
| 1 | id | UUID | PRIMARY KEY | Report unique ID |
| 2 | created_by_id | UUID | NOT NULL, FK | Reporter user ID |
| 3 | against_user_id | UUID | NOT NULL, FK | Reported user ID |
| 4 | booking_id | UUID | FK | Related booking |
| 5 | role_of_reporter | TEXT | NOT NULL, CHECK | Reporter's role |
| 6 | reason | TEXT | NOT NULL | Report reason |
| 7 | status | TEXT | NOT NULL, CHECK, DEFAULT 'open' | Report status |
| 8 | admin_notes | TEXT | - | Admin notes |
| 9 | created_at | TIMESTAMPTZ | DEFAULT NOW() | Report date |
| 10 | updated_at | TIMESTAMPTZ | DEFAULT NOW() | Last update date |

**Status Values:** open, in_review, resolved, dismissed

---

## Table 10: payouts
**Purpose:** Tutor payout records

| # | Column Name | Data Type | Key/Constraint | Description |
|---|------------|-----------|----------------|-------------|
| 1 | id | UUID | PRIMARY KEY | Payout unique ID |
| 2 | tutor_id | UUID | NOT NULL, FK | Tutor receiving payout |
| 3 | total_earnings | NUMERIC(10, 2) | DEFAULT 0 | Gross earnings (RM) |
| 4 | platform_fee_total | NUMERIC(10, 2) | DEFAULT 0 | Platform fees (RM) |
| 5 | period_start | DATE | NOT NULL | Period start date |
| 6 | period_end | DATE | NOT NULL | Period end date |
| 7 | created_at | TIMESTAMPTZ | DEFAULT NOW() | Payout record date |

---

## Table 11: subscriptions
**Purpose:** Premium subscription plans

| # | Column Name | Data Type | Key/Constraint | Description |
|---|------------|-----------|----------------|-------------|
| 1 | id | UUID | PRIMARY KEY | Subscription unique ID |
| 2 | user_id | UUID | NOT NULL, FK | Subscribed user |
| 3 | status | TEXT | NOT NULL, CHECK | Subscription status |
| 4 | plan_type | TEXT | NOT NULL, CHECK | Plan duration |
| 5 | payment_reference | TEXT | - | Payment reference |
| 6 | current_period_end | TIMESTAMPTZ | - | Expiry date |
| 7 | created_at | TIMESTAMPTZ | DEFAULT NOW() | Subscription start |
| 8 | updated_at | TIMESTAMPTZ | DEFAULT NOW() | Last update date |

**Status Values:** active, cancelled, expired  
**Plan Types:** monthly, yearly

---

## Table 12: notifications
**Purpose:** In-app notification system

| # | Column Name | Data Type | Key/Constraint | Description |
|---|------------|-----------|----------------|-------------|
| 1 | id | UUID | PRIMARY KEY | Notification unique ID |
| 2 | user_id | UUID | NOT NULL, FK | User receiving notification |
| 3 | type | TEXT | NOT NULL | Notification type |
| 4 | data | JSONB | DEFAULT '{}' | Notification payload |
| 5 | is_read | BOOLEAN | DEFAULT false | Read status |
| 6 | created_at | TIMESTAMPTZ | DEFAULT NOW() | Notification date |

**Common Types:** booking_request, booking_accepted, class_starting, new_message, badge_earned, payment_received

---

## 📊 Database Statistics

| Metric | Value |
|--------|-------|
| Total Tables | 13 |
| Total Columns | 115+ |
| Primary Keys | 13 |
| Foreign Keys | 28 |
| Indexes | 14 |
| Triggers | 6 |
| RLS Policies | 20+ |

---

## 🔑 Common Data Types Used

| Data Type | Usage | Example |
|-----------|-------|---------|
| UUID | Primary keys, foreign keys | `550e8400-e29b-41d4-a716-446655440000` |
| TEXT | Strings, descriptions | `"John Doe"` |
| TEXT[] | Arrays of strings | `{"English", "Malay"}` |
| INTEGER | Whole numbers | `42` |
| NUMERIC(10, 2) | Money amounts | `125.50` (RM 125.50) |
| BOOLEAN | True/false flags | `true` |
| TIMESTAMPTZ | Timestamps with timezone | `2025-12-29 14:30:00+08` |
| JSONB | Flexible JSON data | `{"badge_id": "first_step"}` |

---

## 🔗 Key Relationships

```
profiles (1) ←→ (1) tutor_profiles
profiles (1) ←→ (1) student_profiles
profiles (1) ←→ (1) student_progress

profiles (1) ←→ (many) bookings (as student)
profiles (1) ←→ (many) bookings (as tutor)

bookings (1) ←→ (many) messages
bookings (1) ←→ (1) booking_reviews
bookings (1) ←→ (1) student_ratings

profiles (1) ←→ (many) notifications
profiles (1) ←→ (many) reports (as reporter)
profiles (1) ←→ (many) reports (as reported)
```

---

*Quick reference version of the complete data dictionary - see COMPLETE_DATA_DICTIONARY.md for full details.*
