# 📚 QuickTutor Database - Complete Data Dictionary

**Project:** QuickTutor - English Speaking Practice Platform  
**Database:** PostgreSQL (Supabase)  
**Last Updated:** January 2, 2026  
**Total Tables:** 13

---

## 📋 Table of Contents

1. [User Management Tables](#1-user-management-tables)
   - profiles
   - tutor_profiles
   - student_profiles
2. [Booking & Session Tables](#2-booking--session-tables)
   - bookings
   - messages
3. [Rating & Review Tables](#3-rating--review-tables)
   - booking_reviews
   - student_ratings
4. [Gamification Tables](#4-gamification-tables)
   - student_progress
5. [Financial Tables](#5-financial-tables)
   - payouts
   - subscriptions
6. [Safety & Admin Tables](#6-safety--admin-tables)
   - reports
   - notifications

---

## 1. User Management Tables

### 1.1 **profiles**
**Description:** Core user account table for all users (students, tutors, admins)

| Column Name | Data Type | Constraints | Description |
|------------|-----------|-------------|-------------|
| `id` | UUID | PRIMARY KEY, FK to auth.users(id) ON DELETE CASCADE | Unique user identifier |
| `full_name` | TEXT | - | User's full name |
| `email` | TEXT | UNIQUE, NOT NULL | User's email address |
| `role` | TEXT | NOT NULL, CHECK (role IN ('student', 'tutor', 'admin')) | User role in system |
| `is_active` | BOOLEAN | DEFAULT true | Account active status |
| `avatar_url` | TEXT | - | URL to user's profile picture |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Account creation timestamp |
| `updated_at` | TIMESTAMPTZ | DEFAULT NOW() | Last update timestamp |

**Indexes:**
- `idx_profiles_role` on `role`
- `idx_profiles_email` on `email`

---

### 1.2 **tutor_profiles**
**Description:** Extended profile information specific to tutors

| Column Name | Data Type | Constraints | Description |
|------------|-----------|-------------|-------------|
| `id` | UUID | PRIMARY KEY, FK to profiles(id) ON DELETE CASCADE | Tutor's user ID |
| `bio` | TEXT | - | Tutor's biography/description |
| `subjects` | TEXT[] | DEFAULT '{}' | Array of subjects taught (deprecated - now "English Speaking") |
| `grades` | TEXT[] | DEFAULT '{}' | Array of grade levels taught |
| `languages` | TEXT[] | DEFAULT '{}' | Languages tutor speaks |
| `specialization` | TEXT | - | English teaching specialization (Grammar, Conversation, Business, etc.) |
| `hourly_rate` | NUMERIC(10, 2) | DEFAULT 0 | Tutor's rate per hour (RM) |
| `is_online` | BOOLEAN | DEFAULT false | Current online status |
| `rating_average` | NUMERIC(3, 2) | DEFAULT 0 | Average rating (0.00 - 5.00) |
| `rating_count` | INTEGER | DEFAULT 0 | Total number of ratings received |
| `ic_url` | TEXT | - | URL to ID card/IC document |
| `certificate_url` | TEXT | - | URL to teaching certificate |
| `bank_statement_url` | TEXT | - | URL to bank statement document |
| `verification_status` | TEXT | DEFAULT 'pending', CHECK (verification_status IN ('pending', 'approved', 'rejected')) | Admin verification status |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Profile creation timestamp |
| `updated_at` | TIMESTAMPTZ | DEFAULT NOW() | Last update timestamp |

**Indexes:**
- `idx_tutor_profiles_online` on `is_online`
- `idx_booking_reviews_tutor` on `tutor_id`

**Auto-Calculated Fields:**
- `rating_average` - Updated by trigger when new review is added
- `rating_count` - Updated by trigger when new review is added

---

### 1.3 **student_profiles**
**Description:** Extended profile information specific to students

| Column Name | Data Type | Constraints | Description |
|------------|-----------|-------------|-------------|
| `id` | UUID | PRIMARY KEY, FK to profiles(id) ON DELETE CASCADE | Student's user ID |
| `preferred_subjects` | TEXT[] | DEFAULT '{}' | Student's preferred learning topics (deprecated) |
| `preferred_languages` | TEXT[] | DEFAULT '{}' | Languages student wants to learn in |
| `english_level` | TEXT | - | Current English proficiency level (Beginner, Intermediate, Advanced) |
| `grade_level` | TEXT | - | Student's education grade level (Primary 1-6, Form 1-5, etc.) |
| `rating_average` | NUMERIC(3, 2) | DEFAULT 0 | Average behavior rating from tutors (0.00 - 5.00) |
| `rating_count` | INTEGER | DEFAULT 0 | Total ratings received from tutors |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Profile creation timestamp |
| `updated_at` | TIMESTAMPTZ | DEFAULT NOW() | Last update timestamp |

**Indexes:**
- `idx_student_ratings_student` on `student_id`

**Auto-Calculated Fields:**
- `rating_average` - Updated by trigger when tutor rates student
- `rating_count` - Updated by trigger when tutor rates student

---

## 2. Booking & Session Tables

### 2.1 **bookings**
**Description:** Records all tutoring session bookings and their status

| Column Name | Data Type | Constraints | Description |
|------------|-----------|-------------|-------------|
| `id` | UUID | PRIMARY KEY, DEFAULT uuid_generate_v4() | Unique booking identifier |
| `student_id` | UUID | NOT NULL, FK to profiles(id) ON DELETE CASCADE | Student who booked |
| `tutor_id` | UUID | NOT NULL, FK to profiles(id) ON DELETE CASCADE | Tutor assigned |
| `status` | TEXT | NOT NULL, DEFAULT 'pending', CHECK (status IN ('pending', 'accepted', 'rejected', 'in_progress', 'completed', 'cancelled')) | Current booking status |
| `subject` | TEXT | - | Subject/topic (usually "English Speaking") |
| `grade_level` | TEXT | - | Student's grade level for this session |
| `language` | TEXT | - | Language used in session |
| `session_type` | TEXT | - | Type of session (Grammar Practice, Conversation, etc.) |
| `start_time` | TIMESTAMPTZ | - | Scheduled start time |
| `end_time` | TIMESTAMPTZ | - | Scheduled end time |
| `duration_minutes` | INTEGER | - | Session duration in minutes |
| `tutor_earnings` | NUMERIC(10, 2) | DEFAULT 0 | Amount tutor receives (RM) |
| `platform_fee` | NUMERIC(10, 2) | DEFAULT 0 | Platform commission (RM) |
| `total_amount` | NUMERIC(10, 2) | DEFAULT 0 | Total amount charged (RM) |
| `payment_status` | TEXT | - | Payment confirmation status (simulated) |
| `payment_method` | TEXT | - | Payment method used (bank_transfer, online_banking, ewallet) |
| `early_end_requested` | BOOLEAN | DEFAULT false | Student requested early end |
| `early_end_approved` | BOOLEAN | DEFAULT false | Tutor approved early end |
| `early_end_requested_at` | TIMESTAMPTZ | - | Timestamp of early end request |
| `call_status` | TEXT | CHECK (call_status IN ('not_started', 'calling', 'connected', 'ended', NULL)), DEFAULT 'not_started' | Audio call status |
| `call_started_by` | UUID | FK to profiles(id) | User who initiated call |
| `call_started_at` | TIMESTAMPTZ | - | Call start timestamp |
| `call_ended_at` | TIMESTAMPTZ | - | Call end timestamp |
| `call_ended_reason` | TEXT | - | Reason for ending call (normal, early_end_student, inappropriate_content, technical_issue) |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Booking creation timestamp |

**Indexes:**
- `idx_bookings_student` on `student_id`
- `idx_bookings_tutor` on `tutor_id`
- `idx_bookings_status` on `status`

**Common Status Flow:**
1. `pending` → Student creates booking
2. `accepted` → Tutor accepts booking
3. `in_progress` → Session is ongoing
4. `completed` → Session finished successfully
5. `rejected` → Tutor declined booking
6. `cancelled` → Either party cancelled

---

### 2.2 **messages**
**Description:** Chat messages exchanged during tutoring sessions

| Column Name | Data Type | Constraints | Description |
|------------|-----------|-------------|-------------|
| `id` | UUID | PRIMARY KEY, DEFAULT uuid_generate_v4() | Unique message identifier |
| `booking_id` | UUID | NOT NULL, FK to bookings(id) ON DELETE CASCADE | Associated booking/session |
| `sender_id` | UUID | FK to profiles(id) ON DELETE SET NULL | User who sent message |
| `content` | TEXT | NOT NULL | Message text content |
| `type` | TEXT | NOT NULL, DEFAULT 'user', CHECK (type IN ('user', 'system')) | Message type (user or system notification) |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Message sent timestamp |

**Indexes:**
- `idx_messages_booking` on `booking_id`

**Message Types:**
- `user` - Regular chat message from student/tutor
- `system` - Automated system messages (e.g., "Call started", "10 minutes remaining")

---

## 3. Rating & Review Tables

### 3.1 **booking_reviews**
**Description:** Student reviews and ratings for tutors after sessions

| Column Name | Data Type | Constraints | Description |
|------------|-----------|-------------|-------------|
| `id` | UUID | PRIMARY KEY, DEFAULT uuid_generate_v4() | Unique review identifier |
| `booking_id` | UUID | NOT NULL, FK to bookings(id) ON DELETE CASCADE, UNIQUE | Associated booking (one review per booking) |
| `student_id` | UUID | NOT NULL, FK to profiles(id) ON DELETE CASCADE | Student who wrote review |
| `tutor_id` | UUID | NOT NULL, FK to profiles(id) ON DELETE CASCADE | Tutor being reviewed |
| `rating` | INTEGER | NOT NULL, CHECK (rating >= 1 AND rating <= 5) | Star rating (1-5) |
| `comment` | TEXT | - | Written review text |
| `behavior_tags` | TEXT[] | - | Array of behavior tags (e.g., 'patient', 'clear_explanation', 'engaging') |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Review submission timestamp |

**Indexes:**
- `idx_booking_reviews_tutor` on `tutor_id`

**Common Behavior Tags:**
- `patient`, `clear_explanation`, `engaging`, `encouraging`, `well_prepared`, `punctual`, `technical_issues`, `unprofessional`

**Triggers:**
- After INSERT/UPDATE/DELETE: Updates `tutor_profiles.rating_average` and `rating_count`

---

### 3.2 **student_ratings**
**Description:** Tutor ratings for student behavior and participation

| Column Name | Data Type | Constraints | Description |
|------------|-----------|-------------|-------------|
| `id` | UUID | PRIMARY KEY, DEFAULT uuid_generate_v4() | Unique rating identifier |
| `booking_id` | UUID | NOT NULL, FK to bookings(id) ON DELETE CASCADE, UNIQUE(booking_id, tutor_id) | Associated booking |
| `tutor_id` | UUID | NOT NULL, FK to profiles(id) ON DELETE CASCADE | Tutor who gave rating |
| `student_id` | UUID | NOT NULL, FK to profiles(id) ON DELETE CASCADE | Student being rated |
| `rating` | INTEGER | NOT NULL, CHECK (rating >= 1 AND rating <= 5) | Behavior rating (1-5) |
| `behaviors` | TEXT[] | DEFAULT '{}' | Array of behavior tags |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Rating submission timestamp |

**Indexes:**
- `idx_student_ratings_student` on `student_id`

**Common Behavior Tags:**
- `punctual`, `respectful`, `engaged`, `prepared`, `communicative`, `cooperative`, `attentive`, `disruptive`, `unprepared`, `inattentive`

**Triggers:**
- After INSERT/UPDATE/DELETE: Updates `student_profiles.rating_average` and `rating_count`

---

## 4. Gamification Tables

### 4.1 **student_progress**
**Description:** Tracks student learning progress and gamification achievements

| Column Name | Data Type | Constraints | Description |
|------------|-----------|-------------|-------------|
| `student_id` | UUID | PRIMARY KEY, FK to profiles(id) ON DELETE CASCADE | Student's user ID |
| `total_minutes_spoken` | INTEGER | NOT NULL, DEFAULT 0 | Cumulative speaking time in minutes |
| `total_classes_completed` | INTEGER | NOT NULL, DEFAULT 0 | Total number of completed sessions |
| `current_streak` | INTEGER | NOT NULL, DEFAULT 0 | Consecutive days with classes |
| `badges_earned` | JSONB | NOT NULL, DEFAULT '[]'::jsonb | Array of earned badge objects |
| `last_class_date` | TIMESTAMPTZ | - | Date of most recent class |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Progress tracking start date |
| `updated_at` | TIMESTAMPTZ | DEFAULT NOW() | Last progress update timestamp |

**Indexes:**
- `idx_student_progress_student_id` on `student_id`
- `idx_student_progress_last_class_date` on `last_class_date`

**Badge JSONB Structure:**
```json
[
  {
    "id": "first_step",
    "name": "First Step",
    "description": "Complete your first class",
    "icon": "🎯",
    "earnedAt": "2025-12-29T10:30:00Z"
  }
]
```

**Available Badges:**
1. **First Step** 🎯 - Complete 1st class
2. **Conversation Starter** 💬 - Speak 30+ minutes
3. **Dedicated Learner** 📚 - Complete 5 classes
4. **Week Warrior** 🔥 - 7-day streak
5. **Chatterbox** 🗣️ - Speak 60+ minutes
6. **Study Star** ⭐ - Complete 10 classes
7. **Marathon Speaker** 🏃 - Speak 120+ minutes
8. **English Master** 👑 - Complete 20 classes

**Triggers:**
- After INSERT on profiles (role='student'): Auto-creates progress entry
- Before UPDATE: Auto-updates `updated_at` timestamp

---

## 5. Financial Tables

### 5.1 **payouts**
**Description:** Records tutor payout/withdrawal transactions

| Column Name | Data Type | Constraints | Description |
|------------|-----------|-------------|-------------|
| `id` | UUID | PRIMARY KEY, DEFAULT uuid_generate_v4() | Unique payout identifier |
| `tutor_id` | UUID | NOT NULL, FK to profiles(id) ON DELETE CASCADE | Tutor receiving payout |
| `total_earnings` | NUMERIC(10, 2) | DEFAULT 0 | Gross earnings before fees (RM) |
| `platform_fee_total` | NUMERIC(10, 2) | DEFAULT 0 | Total platform commission deducted (RM) |
| `period_start` | DATE | NOT NULL | Payout period start date |
| `period_end` | DATE | NOT NULL | Payout period end date |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Payout record creation timestamp |

**Note:** Actual withdrawal details (bank/ewallet info) stored separately in future `withdrawal_requests` table

---

### 5.2 **subscriptions**
**Description:** Premium subscription plans for users (simulated for thesis)

| Column Name | Data Type | Constraints | Description |
|------------|-----------|-------------|-------------|
| `id` | UUID | PRIMARY KEY, DEFAULT uuid_generate_v4() | Unique subscription identifier |
| `user_id` | UUID | NOT NULL, FK to profiles(id) ON DELETE CASCADE | Subscribed user |
| `status` | TEXT | NOT NULL, CHECK (status IN ('active', 'cancelled', 'expired')) | Subscription status |
| `plan_type` | TEXT | NOT NULL, CHECK (plan_type IN ('monthly', 'yearly')) | Subscription duration |
| `payment_reference` | TEXT | - | Simulated payment reference ID |
| `current_period_end` | TIMESTAMPTZ | - | Subscription expiry date |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Subscription start date |
| `updated_at` | TIMESTAMPTZ | DEFAULT NOW() | Last update timestamp |

**Indexes:**
- `idx_subscriptions_user_id` on `user_id`
- `idx_subscriptions_status` on `status`

---

## 6. Safety & Admin Tables

### 6.1 **reports**
**Description:** Safety reports and complaints submitted by users

| Column Name | Data Type | Constraints | Description |
|------------|-----------|-------------|-------------|
| `id` | UUID | PRIMARY KEY, DEFAULT uuid_generate_v4() | Unique report identifier |
| `created_by_id` | UUID | NOT NULL, FK to profiles(id) ON DELETE CASCADE | User who submitted report |
| `against_user_id` | UUID | NOT NULL, FK to profiles(id) ON DELETE CASCADE | User being reported |
| `booking_id` | UUID | FK to bookings(id) ON DELETE SET NULL | Associated booking (if applicable) |
| `role_of_reporter` | TEXT | NOT NULL, CHECK (role_of_reporter IN ('student', 'tutor')) | Reporter's role |
| `reason` | TEXT | NOT NULL | Report reason/category (Harassment, Inappropriate Content, etc.) |
| `status` | TEXT | NOT NULL, DEFAULT 'open', CHECK (status IN ('open', 'in_review', 'resolved', 'dismissed')) | Report handling status |
| `admin_notes` | TEXT | - | Admin's notes on report resolution |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Report submission timestamp |
| `updated_at` | TIMESTAMPTZ | DEFAULT NOW() | Last update timestamp |

**Common Report Reasons:**
- `Inappropriate Behavior`
- `Harassment`
- `Spam`
- `Safety Concern`
- `Payment Issue`
- `Other`

**Triggers:**
- Before UPDATE: Auto-updates `updated_at` timestamp

---

### 6.2 **notifications**
**Description:** In-app notification system for all users

| Column Name | Data Type | Constraints | Description |
|------------|-----------|-------------|-------------|
| `id` | UUID | PRIMARY KEY, DEFAULT uuid_generate_v4() | Unique notification identifier |
| `user_id` | UUID | NOT NULL, FK to profiles(id) ON DELETE CASCADE | User receiving notification |
| `type` | TEXT | NOT NULL | Notification category |
| `data` | JSONB | DEFAULT '{}' | Notification payload (flexible structure) |
| `is_read` | BOOLEAN | DEFAULT false | Read status |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Notification creation timestamp |

**Indexes:**
- `idx_notifications_user` on `user_id`
- `idx_notifications_read` on `(user_id, is_read)`

**Notification Types:**
- `booking_request` - New booking from student
- `booking_accepted` - Tutor accepted booking
- `booking_rejected` - Tutor rejected booking
- `booking_cancelled` - Booking cancelled
- `class_starting` - 15-minute reminder before class
- `class_ended` - Class completed
- `new_message` - New chat message
- `badge_earned` - New achievement unlocked
- `payment_received` - Payment confirmed
- `withdrawal_processed` - Payout completed
- `report_update` - Report status changed

**Notification Data JSONB Examples:**
```json
{
  "booking_id": "uuid-here",
  "tutor_name": "John Doe",
  "start_time": "2025-12-30T14:00:00Z"
}
```

---

## 📊 Summary Statistics

| Category | Count |
|----------|-------|
| **Total Tables** | 13 |
| **User Tables** | 3 (profiles, tutor_profiles, student_profiles) |
| **Session Tables** | 2 (bookings, messages) |
| **Rating Tables** | 2 (booking_reviews, student_ratings) |
| **Gamification Tables** | 1 (student_progress) |
| **Financial Tables** | 2 (payouts, subscriptions) |
| **Admin Tables** | 2 (reports, notifications) |
| **Total Columns** | 115+ |
| **Foreign Keys** | 28 |
| **Indexes** | 14 |
| **Triggers** | 6 |

---

## 🔐 Security Features

### Row Level Security (RLS)
All tables have RLS policies enabled to ensure data privacy:

- **Students** can only view/edit their own data
- **Tutors** can only view/edit their own data
- **Admins** have full access to all tables
- **Cross-role access** allowed only for relevant relationships (e.g., tutors can view student progress for their students)

### Storage Buckets
1. **avatars** - Public bucket for profile pictures
2. **tutor_documents** - Private bucket for verification documents (IC, certificates, bank statements)

---

## 📝 Notes for Thesis

### Database Design Principles Used:
1. **Normalization** - Data split across 13 specialized tables to reduce redundancy
2. **Referential Integrity** - Foreign keys with CASCADE/SET NULL for data consistency
3. **Data Types** - Appropriate types (UUID for IDs, TIMESTAMPTZ for times, JSONB for flexible data)
4. **Indexing** - Strategic indexes on frequently queried columns
5. **Triggers** - Automated calculations (ratings, timestamps)
6. **Constraints** - CHECK constraints for data validation
7. **Security** - Row Level Security policies for privacy

### Technology Stack:
- **Database:** PostgreSQL 15+
- **Platform:** Supabase (Cloud PostgreSQL with real-time features)
- **Authentication:** Supabase Auth (JWT-based)
- **Storage:** Supabase Storage (S3-compatible)

---

*This data dictionary represents the complete database schema for QuickTutor as of January 2, 2026.*
