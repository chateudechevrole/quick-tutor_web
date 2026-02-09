# 📊 QuickTutor Database - Tables Summary

**Database:** PostgreSQL (Supabase)  
**Total Tables:** 13  
**Date:** January 2, 2026

---

## Quick Table List

| # | Table Name | Columns | Primary Purpose |
|---|------------|---------|-----------------|
| 1 | `profiles` | 8 | User accounts (students, tutors, admins) |
| 2 | `tutor_profiles` | 16 | Tutor-specific information |
| 3 | `student_profiles` | 9 | Student-specific information |
| 4 | `bookings` | 25 | Tutoring session appointments |
| 5 | `booking_reviews` | 8 | Student reviews for tutors |
| 6 | `student_ratings` | 7 | Tutor ratings for students |
| 7 | `student_progress` | 8 | Gamification and achievements |
| 8 | `messages` | 6 | Session chat messages |
| 9 | `reports` | 10 | Safety reports and complaints |
| 10 | `payouts` | 7 | Tutor earnings records |
| 11 | `subscriptions` | 8 | Premium subscription plans |
| 12 | `notifications` | 6 | In-app notifications |
| **TOTAL** | **13 tables** | **118 columns** | - |

---

## Tables by Module

### 👥 User Management (3 tables)
1. **profiles** - Core user accounts
2. **tutor_profiles** - Tutor details (bio, rates, verification)
3. **student_profiles** - Student details (level, preferences)

### 📅 Booking System (2 tables)
4. **bookings** - Session appointments and status
5. **messages** - Chat during sessions

### ⭐ Rating System (2 tables)
6. **booking_reviews** - Students rate tutors
7. **student_ratings** - Tutors rate students

### 🎮 Gamification (1 table)
8. **student_progress** - Badges, streaks, stats

### 💰 Financial (2 tables)
9. **payouts** - Tutor earnings tracking
10. **subscriptions** - Premium memberships

### 🛡️ Safety & Admin (2 tables)
11. **reports** - User complaints and safety issues
12. **notifications** - System alerts and messages

---

## Table Relationships Diagram

```
                    ┌─────────────┐
                    │  profiles   │ (Core users)
                    └──────┬──────┘
                           │
         ┌─────────────────┼─────────────────┐
         │                 │                 │
         ↓                 ↓                 ↓
┌────────────────┐ ┌─────────────────┐ ┌────────────────┐
│ tutor_profiles │ │student_profiles │ │student_progress│
└────────────────┘ └─────────────────┘ └────────────────┘
         │                 │
         └────────┬────────┘
                  ↓
          ┌──────────────┐
          │   bookings   │ (Sessions)
          └──────┬───────┘
                 │
    ┌────────────┼────────────┐
    │            │            │
    ↓            ↓            ↓
┌─────────┐ ┌──────────────┐ ┌──────────────┐
│messages │ │booking_reviews│ │student_ratings│
└─────────┘ └──────────────┘ └──────────────┘

┌──────────────┐  ┌────────────┐  ┌───────────────┐
│   reports    │  │  payouts   │  │subscriptions  │
└──────────────┘  └────────────┘  └───────────────┘
        (All reference profiles table)

┌───────────────┐
│ notifications │
└───────────────┘
```

---

## Column Count by Table

```
profiles               ████████           8 columns
tutor_profiles         ████████████████  16 columns
student_profiles       █████████          9 columns
bookings              █████████████████████████  25 columns
booking_reviews        ████████           8 columns
student_ratings        ███████            7 columns
student_progress       ████████           8 columns
messages              ██████              6 columns
reports               ██████████         10 columns
payouts               ███████             7 columns
subscriptions         ████████            8 columns
notifications         ██████              6 columns
```

---

## Key Features

### 🔑 Primary Keys
- All tables use **UUID** as primary key
- UUIDs provide globally unique identifiers
- Better security (unpredictable IDs)

### 🔗 Foreign Keys (28 total)
- Ensure referential integrity
- CASCADE deletion where appropriate
- Maintain data consistency

### 📇 Indexes (14 total)
- Speed up queries on frequently accessed columns
- Examples: email lookups, status filters, user associations

### ⚡ Triggers (6 total)
- Auto-update timestamps
- Auto-calculate rating averages
- Auto-create student progress records

### 🔐 Security
- Row Level Security (RLS) on all tables
- Role-based access control
- Encrypted password storage (via Supabase Auth)

---

## Most Complex Tables

### 1. **bookings** (25 columns)
Why: Tracks entire session lifecycle including payment, audio call, early ending, and all timing details

### 2. **tutor_profiles** (16 columns)
Why: Extensive tutor information including rates, documents, verification, and ratings

### 3. **reports** (10 columns)
Why: Comprehensive safety reporting with status tracking and admin workflow

---

## Simplest Tables

### 1. **messages** (6 columns)
Purpose: Simple chat message storage

### 2. **notifications** (6 columns)
Purpose: Basic notification queue

### 3. **student_ratings** (7 columns)
Purpose: Straightforward rating records

---

## Table Sizes (Expected Growth)

| Table | Growth Rate | Reason |
|-------|-------------|--------|
| `bookings` | HIGH | One per session |
| `messages` | VERY HIGH | Multiple per session |
| `notifications` | VERY HIGH | Multiple per user per day |
| `booking_reviews` | MEDIUM | One per completed session |
| `student_ratings` | MEDIUM | One per completed session |
| `profiles` | LOW | One per user |
| `tutor_profiles` | LOW | One per tutor |
| `student_profiles` | LOW | One per student |
| `student_progress` | LOW | One per student |
| `reports` | LOW | Occasional submissions |
| `payouts` | LOW | Monthly or bi-weekly |
| `subscriptions` | LOW | One per subscribed user |

---

## Data Types Used

| Data Type | Occurrences | Usage |
|-----------|-------------|-------|
| UUID | 40+ | Primary & foreign keys |
| TEXT | 35+ | Strings, descriptions |
| TIMESTAMPTZ | 20+ | All timestamps |
| TEXT[] | 10+ | Arrays (subjects, tags) |
| INTEGER | 8+ | Counts, ratings |
| NUMERIC(10,2) | 6+ | Money amounts |
| BOOLEAN | 6+ | Flags (active, online) |
| JSONB | 2 | Flexible data (badges, notifications) |
| DATE | 2 | Period dates |

---

## For Your Thesis

### Database Design Principles:
1. **Normalization** - Avoided data redundancy
2. **Referential Integrity** - Foreign key constraints
3. **Data Validation** - CHECK constraints
4. **Audit Trail** - created_at/updated_at timestamps
5. **Scalability** - Indexed frequently queried columns
6. **Security** - Row Level Security policies

### Technology Justification:
- **PostgreSQL** - Robust relational database
- **UUID Keys** - Better security and distribution
- **JSONB** - Flexible schema for evolving features
- **Triggers** - Automated calculations
- **Supabase** - Real-time capabilities + auth

---

*Complete data dictionary details available in COMPLETE_DATA_DICTIONARY.md and DATA_DICTIONARY_FOR_THESIS.md*
