# 📝 QuickTutor - Data Dictionary for Thesis

**Database System:** PostgreSQL 15+ (Supabase)  
**Total Tables:** 13  
**Date:** January 2, 2026

---

## 1️⃣ TABLE: profiles
**Description:** Core user account information for students, tutors, and admins

| Column Name | Data Type | Description |
|------------|-----------|-------------|
| id | UUID | Primary key, user unique identifier |
| full_name | TEXT | User's full name |
| email | TEXT | User's email address (unique) |
| role | TEXT | User role: student, tutor, or admin |
| is_active | BOOLEAN | Account activation status |
| avatar_url | TEXT | URL to profile picture |
| created_at | TIMESTAMPTZ | Account creation timestamp |
| updated_at | TIMESTAMPTZ | Last modification timestamp |

---

## 2️⃣ TABLE: tutor_profiles
**Description:** Extended profile data specific to tutors

| Column Name | Data Type | Description |
|------------|-----------|-------------|
| id | UUID | Primary key, references profiles(id) |
| bio | TEXT | Tutor's biography and introduction |
| subjects | TEXT[] | Array of subjects taught |
| grades | TEXT[] | Array of grade levels taught |
| languages | TEXT[] | Array of languages spoken |
| specialization | TEXT | English teaching specialization |
| hourly_rate | NUMERIC(10,2) | Hourly rate in Malaysian Ringgit (RM) |
| is_online | BOOLEAN | Current online availability status |
| rating_average | NUMERIC(3,2) | Average rating from students (0.00-5.00) |
| rating_count | INTEGER | Total number of ratings received |
| ic_url | TEXT | URL to identity card document |
| certificate_url | TEXT | URL to teaching certificate |
| bank_statement_url | TEXT | URL to bank statement |
| verification_status | TEXT | Admin verification status (pending/approved/rejected) |
| created_at | TIMESTAMPTZ | Profile creation timestamp |
| updated_at | TIMESTAMPTZ | Last modification timestamp |

---

## 3️⃣ TABLE: student_profiles
**Description:** Extended profile data specific to students

| Column Name | Data Type | Description |
|------------|-----------|-------------|
| id | UUID | Primary key, references profiles(id) |
| preferred_subjects | TEXT[] | Array of preferred learning topics |
| preferred_languages | TEXT[] | Array of preferred languages |
| english_level | TEXT | English proficiency level (Beginner/Intermediate/Advanced) |
| grade_level | TEXT | Student's current education grade level |
| rating_average | NUMERIC(3,2) | Average behavior rating from tutors (0.00-5.00) |
| rating_count | INTEGER | Total number of behavior ratings received |
| created_at | TIMESTAMPTZ | Profile creation timestamp |
| updated_at | TIMESTAMPTZ | Last modification timestamp |

---

## 4️⃣ TABLE: bookings
**Description:** Tutoring session bookings and appointment records

| Column Name | Data Type | Description |
|------------|-----------|-------------|
| id | UUID | Primary key, unique booking identifier |
| student_id | UUID | Foreign key to profiles(id), student who booked |
| tutor_id | UUID | Foreign key to profiles(id), assigned tutor |
| status | TEXT | Booking status (pending/accepted/rejected/in_progress/completed/cancelled) |
| subject | TEXT | Subject or topic of the session |
| grade_level | TEXT | Student's grade level for this session |
| language | TEXT | Language used during session |
| session_type | TEXT | Type of English session (Grammar/Conversation/Business/etc) |
| start_time | TIMESTAMPTZ | Scheduled session start time |
| end_time | TIMESTAMPTZ | Scheduled session end time |
| duration_minutes | INTEGER | Session duration in minutes |
| tutor_earnings | NUMERIC(10,2) | Amount tutor receives in RM |
| platform_fee | NUMERIC(10,2) | Platform commission in RM |
| total_amount | NUMERIC(10,2) | Total amount charged in RM |
| payment_status | TEXT | Payment confirmation status |
| payment_method | TEXT | Payment method (bank_transfer/online_banking/ewallet) |
| early_end_requested | BOOLEAN | Student requested to end session early |
| early_end_approved | BOOLEAN | Tutor approved early end request |
| early_end_requested_at | TIMESTAMPTZ | Timestamp of early end request |
| call_status | TEXT | Audio call status (not_started/calling/connected/ended) |
| call_started_by | UUID | User ID who initiated the audio call |
| call_started_at | TIMESTAMPTZ | Audio call start timestamp |
| call_ended_at | TIMESTAMPTZ | Audio call end timestamp |
| call_ended_reason | TEXT | Reason for ending call (normal/early_end/inappropriate/technical) |
| created_at | TIMESTAMPTZ | Booking creation timestamp |

---

## 5️⃣ TABLE: booking_reviews
**Description:** Student reviews and ratings for tutors after sessions

| Column Name | Data Type | Description |
|------------|-----------|-------------|
| id | UUID | Primary key, unique review identifier |
| booking_id | UUID | Foreign key to bookings(id), associated session |
| student_id | UUID | Foreign key to profiles(id), student who wrote review |
| tutor_id | UUID | Foreign key to profiles(id), tutor being reviewed |
| rating | INTEGER | Star rating from 1 to 5 |
| comment | TEXT | Written review text |
| behavior_tags | TEXT[] | Array of behavior tags (patient/clear_explanation/engaging/etc) |
| created_at | TIMESTAMPTZ | Review submission timestamp |

---

## 6️⃣ TABLE: student_ratings
**Description:** Tutor ratings for student behavior and participation

| Column Name | Data Type | Description |
|------------|-----------|-------------|
| id | UUID | Primary key, unique rating identifier |
| booking_id | UUID | Foreign key to bookings(id), associated session |
| tutor_id | UUID | Foreign key to profiles(id), tutor who gave rating |
| student_id | UUID | Foreign key to profiles(id), student being rated |
| rating | INTEGER | Behavior rating from 1 to 5 |
| behaviors | TEXT[] | Array of behavior tags (punctual/respectful/engaged/prepared/etc) |
| created_at | TIMESTAMPTZ | Rating submission timestamp |

---

## 7️⃣ TABLE: student_progress
**Description:** Gamification and progress tracking for students

| Column Name | Data Type | Description |
|------------|-----------|-------------|
| student_id | UUID | Primary key, references profiles(id) |
| total_minutes_spoken | INTEGER | Cumulative speaking time in minutes |
| total_classes_completed | INTEGER | Total number of completed sessions |
| current_streak | INTEGER | Consecutive days with classes |
| badges_earned | JSONB | Array of earned achievement badges |
| last_class_date | TIMESTAMPTZ | Date of most recent class |
| created_at | TIMESTAMPTZ | Progress tracking start date |
| updated_at | TIMESTAMPTZ | Last progress update timestamp |

---

## 8️⃣ TABLE: messages
**Description:** Chat messages exchanged during tutoring sessions

| Column Name | Data Type | Description |
|------------|-----------|-------------|
| id | UUID | Primary key, unique message identifier |
| booking_id | UUID | Foreign key to bookings(id), associated session |
| sender_id | UUID | Foreign key to profiles(id), user who sent message |
| content | TEXT | Message text content |
| type | TEXT | Message type (user/system) |
| created_at | TIMESTAMPTZ | Message sent timestamp |

---

## 9️⃣ TABLE: reports
**Description:** Safety reports and user complaints

| Column Name | Data Type | Description |
|------------|-----------|-------------|
| id | UUID | Primary key, unique report identifier |
| created_by_id | UUID | Foreign key to profiles(id), user who submitted report |
| against_user_id | UUID | Foreign key to profiles(id), user being reported |
| booking_id | UUID | Foreign key to bookings(id), related session if applicable |
| role_of_reporter | TEXT | Role of person reporting (student/tutor) |
| reason | TEXT | Report reason category |
| status | TEXT | Report status (open/in_review/resolved/dismissed) |
| admin_notes | TEXT | Admin's notes on resolution |
| created_at | TIMESTAMPTZ | Report submission timestamp |
| updated_at | TIMESTAMPTZ | Last update timestamp |

---

## 🔟 TABLE: payouts
**Description:** Tutor earnings and payout transaction records

| Column Name | Data Type | Description |
|------------|-----------|-------------|
| id | UUID | Primary key, unique payout identifier |
| tutor_id | UUID | Foreign key to profiles(id), tutor receiving payout |
| total_earnings | NUMERIC(10,2) | Total earnings before fees in RM |
| platform_fee_total | NUMERIC(10,2) | Total platform commission deducted in RM |
| period_start | DATE | Payout period start date |
| period_end | DATE | Payout period end date |
| created_at | TIMESTAMPTZ | Payout record creation timestamp |

---

## 1️⃣1️⃣ TABLE: subscriptions
**Description:** Premium subscription plans for users

| Column Name | Data Type | Description |
|------------|-----------|-------------|
| id | UUID | Primary key, unique subscription identifier |
| user_id | UUID | Foreign key to profiles(id), subscribed user |
| status | TEXT | Subscription status (active/cancelled/expired) |
| plan_type | TEXT | Plan duration (monthly/yearly) |
| payment_reference | TEXT | Payment reference or transaction ID |
| current_period_end | TIMESTAMPTZ | Subscription expiry date |
| created_at | TIMESTAMPTZ | Subscription start date |
| updated_at | TIMESTAMPTZ | Last modification timestamp |

---

## 1️⃣2️⃣ TABLE: notifications
**Description:** In-app notification system for all users

| Column Name | Data Type | Description |
|------------|-----------|-------------|
| id | UUID | Primary key, unique notification identifier |
| user_id | UUID | Foreign key to profiles(id), recipient user |
| type | TEXT | Notification type/category |
| data | JSONB | Notification payload (flexible JSON structure) |
| is_read | BOOLEAN | Read status flag |
| created_at | TIMESTAMPTZ | Notification creation timestamp |

---

## 📊 Database Summary

| Metric | Value |
|--------|-------|
| Total Tables | 13 |
| Total Attributes (Columns) | 115+ |
| Primary Keys | 13 |
| Foreign Keys | 28 |
| Database Indexes | 14 |
| Database Triggers | 6 |
| Row Level Security Policies | 20+ |

---

## 🔐 Security & Constraints

### Data Integrity Constraints:
- **Primary Keys:** All tables have UUID primary keys
- **Foreign Keys:** 28 foreign key relationships ensure referential integrity
- **Check Constraints:** Enforce valid values (e.g., rating 1-5, specific status values)
- **Unique Constraints:** Prevent duplicate entries (e.g., unique email, one review per booking)
- **NOT NULL Constraints:** Ensure critical fields always have values

### Security Features:
- **Row Level Security (RLS):** Enabled on all tables
- **Role-Based Access:** Students, tutors, and admins have different permissions
- **CASCADE Deletion:** Related records deleted when parent is removed
- **Timestamp Tracking:** All records have creation and update timestamps

---

## 📈 Automatic Calculations (Triggers)

1. **Auto-update tutor ratings** when booking_reviews are added/modified
2. **Auto-update student ratings** when student_ratings are added/modified
3. **Auto-create student_progress** record when new student registers
4. **Auto-update updated_at timestamps** on record modifications

---

## 💾 Data Types Glossary

| Data Type | Description | Example |
|-----------|-------------|---------|
| UUID | Universally Unique Identifier | 550e8400-e29b-41d4-a716-446655440000 |
| TEXT | Variable-length string | "Hello World" |
| TEXT[] | Array of text values | {"English", "Malay", "Chinese"} |
| INTEGER | Whole number | 42 |
| NUMERIC(10,2) | Decimal number (10 digits, 2 after decimal) | 125.50 |
| BOOLEAN | True or false value | true / false |
| TIMESTAMPTZ | Timestamp with timezone | 2025-12-29 14:30:00+08 |
| JSONB | Binary JSON format | {"key": "value"} |
| DATE | Calendar date | 2025-12-29 |

---

## 🔗 Entity Relationships

### One-to-One Relationships:
- profiles ↔ tutor_profiles
- profiles ↔ student_profiles
- profiles ↔ student_progress
- bookings ↔ booking_reviews
- bookings ↔ student_ratings

### One-to-Many Relationships:
- profiles → bookings (as student)
- profiles → bookings (as tutor)
- profiles → notifications
- profiles → reports (as reporter)
- profiles → reports (as reported user)
- bookings → messages

---

*This data dictionary documents the complete database schema for the QuickTutor English Speaking Practice Platform.*
