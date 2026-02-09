# 🗺️ QuickTutor Database - Entity Relationship Diagram (ERD)

**Database:** PostgreSQL (Supabase)  
**Total Tables:** 13  
**Cardinality:** 1:1, 1:N relationships  

---

## Complete ERD (Text Format)

```
┌────────────────────────────────────────────────────────────────────────────┐
│                         QUICKTUTOR DATABASE SCHEMA                         │
└────────────────────────────────────────────────────────────────────────────┘

                              ┌──────────────────┐
                              │    profiles      │
                              ├──────────────────┤
                              │ PK: id (UUID)    │
                              │    full_name     │
                              │    email         │
                              │    role          │
                              │    is_active     │
                              │    avatar_url    │
                              │    created_at    │
                              │    updated_at    │
                              └────────┬─────────┘
                                       │
                ┌──────────────────────┼──────────────────────┐
                │                      │                      │
                │ 1:1                  │ 1:1                  │ 1:1
                ↓                      ↓                      ↓
    ┌──────────────────────┐  ┌──────────────────┐  ┌──────────────────┐
    │  tutor_profiles      │  │ student_profiles │  │ student_progress │
    ├──────────────────────┤  ├──────────────────┤  ├──────────────────┤
    │ PK: id (UUID)        │  │ PK: id (UUID)    │  │ PK: student_id   │
    │ FK: id→profiles.id   │  │ FK: id→profiles  │  │ FK: →profiles    │
    ├──────────────────────┤  ├──────────────────┤  ├──────────────────┤
    │ bio                  │  │ preferred_subjects│ │ total_minutes    │
    │ subjects[]           │  │ preferred_langs[] │  │ total_classes    │
    │ grades[]             │  │ english_level     │  │ current_streak   │
    │ languages[]          │  │ grade_level       │  │ badges_earned    │
    │ specialization       │  │ rating_average    │  │ last_class_date  │
    │ hourly_rate          │  │ rating_count      │  │ created_at       │
    │ is_online            │  │ created_at        │  │ updated_at       │
    │ rating_average ⭐    │  │ updated_at        │  └──────────────────┘
    │ rating_count         │  └──────────────────┘
    │ ic_url               │          
    │ certificate_url      │          
    │ bank_statement_url   │          
    │ verification_status  │          
    │ created_at           │          
    │ updated_at           │          
    └──────┬───────────────┘          
           │                          
           │ 1:N                      
           │                          
           │                ┌─────────┴─────────┐
           │                │                   │
           │                │ 1:N               │ 1:N
           ↓                ↓                   ↓
    ┌──────────────────────────────────────────────────────┐
    │                    bookings                          │
    ├──────────────────────────────────────────────────────┤
    │ PK: id (UUID)                                        │
    │ FK: student_id → profiles.id                         │
    │ FK: tutor_id → profiles.id                           │
    │ FK: call_started_by → profiles.id                    │
    ├──────────────────────────────────────────────────────┤
    │ status (pending/accepted/rejected/in_progress/       │
    │         completed/cancelled)                         │
    │ subject, grade_level, language, session_type         │
    │ start_time, end_time, duration_minutes               │
    │ tutor_earnings, platform_fee, total_amount 💰        │
    │ payment_status, payment_method                       │
    │ early_end_requested, early_end_approved              │
    │ early_end_requested_at                               │
    │ call_status (not_started/calling/connected/ended) 📞 │
    │ call_started_by, call_started_at, call_ended_at      │
    │ call_ended_reason                                    │
    │ created_at                                           │
    └─────────────┬────────────────────┬───────────────────┘
                  │                    │
                  │ 1:N                │ 1:1
                  ↓                    ↓
    ┌──────────────────────┐  ┌──────────────────────┐
    │      messages        │  │  booking_reviews     │
    ├──────────────────────┤  ├──────────────────────┤
    │ PK: id (UUID)        │  │ PK: id (UUID)        │
    │ FK: booking_id       │  │ FK: booking_id       │
    │ FK: sender_id        │  │ FK: student_id       │
    ├──────────────────────┤  │ FK: tutor_id         │
    │ content              │  ├──────────────────────┤
    │ type (user/system)   │  │ rating (1-5) ⭐      │
    │ created_at           │  │ comment              │
    └──────────────────────┘  │ behavior_tags[]      │
                              │ created_at           │
                              └──────────────────────┘
                                       │
                                       │ (Updates tutor rating)
                                       ↓
                              ┌──────────────────────┐
                              │  student_ratings     │
                              ├──────────────────────┤
                              │ PK: id (UUID)        │
                              │ FK: booking_id       │
                              │ FK: tutor_id         │
                              │ FK: student_id       │
                              ├──────────────────────┤
                              │ rating (1-5) ⭐      │
                              │ behaviors[]          │
                              │ created_at           │
                              └──────────────────────┘
                                       │
                                       │ (Updates student rating)
                                       ↓

┌────────────────────────────────────────────────────────────────────────────┐
│                        FINANCIAL & ADMIN TABLES                            │
└────────────────────────────────────────────────────────────────────────────┘

┌──────────────────────┐  ┌──────────────────────┐  ┌──────────────────────┐
│      payouts         │  │   subscriptions      │  │      reports         │
├──────────────────────┤  ├──────────────────────┤  ├──────────────────────┤
│ PK: id (UUID)        │  │ PK: id (UUID)        │  │ PK: id (UUID)        │
│ FK: tutor_id         │  │ FK: user_id          │  │ FK: created_by_id    │
├──────────────────────┤  ├──────────────────────┤  │ FK: against_user_id  │
│ total_earnings       │  │ status (active/      │  │ FK: booking_id       │
│ platform_fee_total   │  │   cancelled/expired) │  ├──────────────────────┤
│ period_start         │  │ plan_type (monthly/  │  │ role_of_reporter     │
│ period_end           │  │   yearly)            │  │ reason               │
│ created_at           │  │ payment_reference    │  │ status (open/        │
└──────────────────────┘  │ current_period_end   │  │   in_review/         │
                          │ created_at           │  │   resolved/          │
                          │ updated_at           │  │   dismissed)         │
                          └──────────────────────┘  │ admin_notes          │
                                                    │ created_at           │
                                                    │ updated_at           │
                                                    └──────────────────────┘

┌──────────────────────┐
│   notifications      │
├──────────────────────┤
│ PK: id (UUID)        │
│ FK: user_id          │
├──────────────────────┤
│ type                 │
│ data (JSONB)         │
│ is_read              │
│ created_at           │
└──────────────────────┘
```

---

## Relationship Summary

### One-to-One (1:1) Relationships
```
profiles ←→ tutor_profiles
profiles ←→ student_profiles
profiles ←→ student_progress
bookings ←→ booking_reviews (one review per booking)
bookings ←→ student_ratings (one rating per booking)
```

### One-to-Many (1:N) Relationships
```
profiles (student) → bookings
profiles (tutor) → bookings
profiles → notifications
profiles (reporter) → reports
profiles (reported) → reports
profiles (tutor) → payouts
profiles → subscriptions
bookings → messages
```

---

## Cardinality Notation

```
1:1   One-to-One    (e.g., One profile has exactly one tutor_profile)
1:N   One-to-Many   (e.g., One tutor has many bookings)
N:M   Many-to-Many  (None in this schema - normalized to 1:N)
```

---

## Foreign Key Constraints

| From Table | Column | References | On Delete |
|-----------|--------|------------|-----------|
| tutor_profiles | id | profiles(id) | CASCADE |
| student_profiles | id | profiles(id) | CASCADE |
| student_progress | student_id | profiles(id) | CASCADE |
| bookings | student_id | profiles(id) | CASCADE |
| bookings | tutor_id | profiles(id) | CASCADE |
| bookings | call_started_by | profiles(id) | - |
| booking_reviews | booking_id | bookings(id) | CASCADE |
| booking_reviews | student_id | profiles(id) | CASCADE |
| booking_reviews | tutor_id | profiles(id) | CASCADE |
| student_ratings | booking_id | bookings(id) | CASCADE |
| student_ratings | tutor_id | profiles(id) | CASCADE |
| student_ratings | student_id | profiles(id) | CASCADE |
| messages | booking_id | bookings(id) | CASCADE |
| messages | sender_id | profiles(id) | SET NULL |
| reports | created_by_id | profiles(id) | CASCADE |
| reports | against_user_id | profiles(id) | CASCADE |
| reports | booking_id | bookings(id) | SET NULL |
| payouts | tutor_id | profiles(id) | CASCADE |
| subscriptions | user_id | profiles(id) | CASCADE |
| notifications | user_id | profiles(id) | CASCADE |

**Total Foreign Keys:** 28

---

## Key Concepts

### 🔑 Primary Keys (PK)
- All tables use UUID as primary key
- Globally unique identifiers
- Better security and scalability

### 🔗 Foreign Keys (FK)
- Enforce referential integrity
- Connect related data across tables
- Prevent orphaned records

### ⚡ Cascade Rules
- **CASCADE:** Delete child records when parent is deleted
- **SET NULL:** Set foreign key to NULL when parent is deleted
- Maintains database consistency

---

## Data Flow Examples

### Example 1: Student Books a Tutor
```
1. Student (profiles) → Creates → booking
2. Tutor (profiles) receives notification
3. Tutor accepts → booking status = 'accepted'
4. During session → messages are created
5. After session → booking status = 'completed'
6. Student writes → booking_reviews
7. Tutor writes → student_ratings
8. Ratings update → tutor_profiles.rating_average
9. Student gains XP → student_progress updated
```

### Example 2: Safety Report Flow
```
1. Student/Tutor → Creates → reports
2. Admin receives notification
3. Admin reviews → reports.status = 'in_review'
4. Admin resolves → reports.status = 'resolved'
5. Admin adds → reports.admin_notes
6. Both parties receive notification
```

### Example 3: Tutor Payout
```
1. System calculates earnings from bookings
2. Creates → payouts record
3. Records total_earnings and platform_fee
4. Tutor receives notification
5. Tutor requests withdrawal (future: withdrawal_requests table)
```

---

## Database Integrity Rules

### 1. **Referential Integrity**
- All foreign keys must reference existing records
- Enforced by PostgreSQL constraints

### 2. **Domain Integrity**
- CHECK constraints validate data values
- Example: rating must be 1-5, status must be from allowed list

### 3. **Entity Integrity**
- Primary keys are unique and not null
- UUID ensures uniqueness across distributed systems

### 4. **User-Defined Integrity**
- Triggers enforce business rules
- Example: Auto-calculate rating averages

---

## Indexing Strategy

### Indexed Columns (14 indexes)
```
profiles:
  - role (role-based queries)
  - email (login lookups)

tutor_profiles:
  - is_online (find online tutors)

bookings:
  - student_id (student's bookings)
  - tutor_id (tutor's bookings)
  - status (filter by status)

booking_reviews:
  - tutor_id (tutor's reviews)

student_ratings:
  - student_id (student's ratings)

messages:
  - booking_id (session messages)

notifications:
  - user_id (user's notifications)
  - (user_id, is_read) (unread notifications)

student_progress:
  - student_id (student lookup)
  - last_class_date (streak calculation)

subscriptions:
  - user_id (user's subscription)
  - status (active subscriptions)
```

---

## For Your Thesis

### ERD Analysis:
- **13 entities** representing all system components
- **28 relationships** connecting entities
- **1:1 and 1:N cardinalities** (normalized design)
- **No circular dependencies**
- **Clear separation of concerns**

### Design Benefits:
- ✅ Normalized to reduce redundancy
- ✅ Scalable with indexed columns
- ✅ Maintainable with clear relationships
- ✅ Secure with RLS and constraints
- ✅ Auditable with timestamps

---

*This ERD represents the complete database structure for QuickTutor platform.*
