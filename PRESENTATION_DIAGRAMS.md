# QuickTutor - Visual Diagrams & Flow Charts

## 🏗️ System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                        FRONTEND                             │
│                     (Next.js 14 App)                        │
│                                                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │   Student    │  │    Tutor     │  │    Admin     │     │
│  │   (Blue)     │  │   (Green)    │  │   (Orange)   │     │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘     │
│         │                  │                  │             │
│         └──────────────────┴──────────────────┘             │
│                            │                                │
└────────────────────────────┼────────────────────────────────┘
                             │
                ┌────────────┴────────────┐
                │                         │
        ┌───────▼────────┐       ┌───────▼────────┐
        │  Next.js API   │       │    Supabase    │
        │    Routes      │       │   (Backend)    │
        │      (5%)      │       │     (95%)      │
        │                │       │                │
        │ • Virtual      │       │ • PostgreSQL   │
        │   Tutor AI     │       │ • Auth (JWT)   │
        │ • LiveKit      │       │ • Real-time    │
        │ • Stripe       │       │ • Storage      │
        │ • Webhooks     │       │ • RLS          │
        └────────────────┘       └────────────────┘
                │                         │
                └────────┬────────────────┘
                         │
        ┌────────────────▼────────────────┐
        │     External Services           │
        │                                 │
        │ • Google Gemini AI             │
        │ • LiveKit (WebRTC)             │
        │ • Stripe (Payments)            │
        │ • Web Speech API               │
        └─────────────────────────────────┘
```

---

## 🔄 User Flow Diagrams

### Student Booking Flow

```
START
  │
  ▼
┌──────────────┐
│  Sign Up /   │
│   Log In     │
└──────┬───────┘
       │
       ▼
┌──────────────────────┐
│ Browse Available     │
│ Tutors               │
│ (Real-time list)     │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Apply Filters        │
│ • Grade Level        │
│ • Subject            │
│ • Language           │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Select Tutor         │
│ (View profile,       │
│  rating, price)      │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Book Session         │
│ • Choose duration    │
│ • Select subject     │
│ • Confirm price      │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐     No     ┌──────────────┐
│ Wait for Tutor       │──────────▶ │  Timeout /   │
│ Acceptance           │            │  Rejected    │
└──────┬───────────────┘            └──────────────┘
       │ Yes
       ▼
┌──────────────────────┐
│ Tutor Starts Class   │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Enter Classroom      │
│ • Real-time chat     │
│ • Timer countdown    │
│ • Early end option   │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Class Ends           │
│ (Timer or manual)    │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Rate & Review Tutor  │
│ • Star rating        │
│ • Behavior tags      │
│ • Written review     │
└──────┬───────────────┘
       │
       ▼
     END
```

### Tutor Journey Flow

```
START
  │
  ▼
┌──────────────┐
│  Sign Up     │
└──────┬───────┘
       │
       ▼
┌──────────────────────┐
│ Complete Profile     │
│ • Bio, subjects      │
│ • Grades, languages  │
│ • Hourly rate        │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Upload Documents     │
│ • IC / ID            │
│ • Certificate        │
│ • Bank Statement     │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Status: PENDING      │
│ (Waiting for admin)  │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐     No     ┌──────────────┐
│ Admin Reviews        │──────────▶ │  REJECTED    │
│ Documents            │            │ (Can reapply)│
└──────┬───────────────┘            └──────────────┘
       │ Yes
       ▼
┌──────────────────────┐
│ Status: APPROVED     │
│ Can access dashboard │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Toggle ONLINE        │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Receive Booking      │
│ Request              │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐     No     ┌──────────────┐
│ Accept Booking?      │──────────▶ │  Rejected    │
└──────┬───────────────┘            └──────────────┘
       │ Yes
       ▼
┌──────────────────────┐
│ Start Class          │
│ (Timer begins)       │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Teach via Chat       │
│ • Real-time msgs     │
│ • Monitor timer      │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ End Class            │
│ (Timer expires or    │
│  early end approved) │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Rate Student         │
│ • Star rating        │
│ • Behavior tags      │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Earnings Updated     │
│ RM27 (90% of RM30)   │
└──────┬───────────────┘
       │
       ▼
     END
```

### Admin Verification Flow

```
START
  │
  ▼
┌──────────────────────┐
│ Login to Admin       │
│ Dashboard            │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ View Pending         │
│ Applications         │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Click on Tutor       │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Review Profile       │
│ • Bio, subjects      │
│ • Rate, experience   │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ View Documents       │
│ (Signed URLs)        │
│ • IC/ID              │
│ • Certificate        │
│ • Bank Statement     │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Verify Authenticity  │
│ • Check names match  │
│ • Validate certs     │
│ • Confirm bank info  │
└──────┬───────────────┘
       │
       ▼
    Decision?
       │
   ┌───┴───┐
   │       │
Approve  Reject
   │       │
   ▼       ▼
┌────┐   ┌──────────────┐
│ ✅ │   │ ❌ Rejected  │
│    │   │ (Can reapply)│
└─┬──┘   └──────────────┘
  │
  ▼
┌──────────────────────┐
│ Tutor Approved       │
│ Can go online        │
└──────────────────────┘
```

---

## 💾 Database Schema Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                     DATABASE TABLES                         │
└─────────────────────────────────────────────────────────────┘

              ┌──────────────┐
              │   profiles   │ (Base user table)
              │──────────────│
              │ • id (PK)    │
              │ • email      │
              │ • role       │
              │ • full_name  │
              │ • avatar_url │
              └───────┬──────┘
                      │
          ┌───────────┴───────────┐
          │                       │
          ▼                       ▼
  ┌───────────────┐       ┌──────────────┐
  │student_profile│       │tutor_profile │
  │───────────────│       │──────────────│
  │• id (FK)      │       │• id (FK)     │
  │• rating_avg   │       │• bio         │
  │• rating_count │       │• subjects[]  │
  │• preferred_   │       │• grades[]    │
  │  subjects[]   │       │• languages[] │
  └───────┬───────┘       │• hourly_rate │
          │               │• ic_url      │
          │               │• cert_url    │
          │               │• bank_url    │
          │               │• is_online   │
          │               │• verification│
          │               │  _status     │
          │               └──────┬───────┘
          │                      │
          └──────────┬───────────┘
                     │
                     ▼
            ┌─────────────────┐
            │    bookings     │
            │─────────────────│
            │ • id (PK)       │
            │ • student_id FK │
            │ • tutor_id (FK) │
            │ • subject       │
            │ • grade_level   │
            │ • language      │
            │ • duration_min  │
            │ • hourly_rate   │
            │ • total_amount  │
            │ • platform_fee  │
            │ • tutor_earning │
            │ • status        │
            │ • created_at    │
            │ • start_time    │
            │ • end_time      │
            └────────┬────────┘
                     │
      ┌──────────────┼──────────────┐
      │              │              │
      ▼              ▼              ▼
┌──────────┐  ┌──────────┐  ┌──────────┐
│ messages │  │ ratings  │  │ reports  │
│──────────│  │──────────│  │──────────│
│• id (PK) │  │• id (PK) │  │• id (PK) │
│• booking │  │• booking │  │• booking │
│  _id (FK)│  │  _id (FK)│  │  _id (FK)│
│• sender  │  │• stars   │  │• reason  │
│• content │  │• tags[]  │  │• status  │
│• sent_at │  │• comment │  │• files[] │
└──────────┘  └──────────┘  └──────────┘

┌────────────────────────────────────────┐
│  Additional Tables:                    │
│  • notifications                       │
│  • tutor_student_ratings               │
│  • student_achievements                │
│  • achievement_definitions             │
│  • student_progress                    │
│  • report_attachments                  │
└────────────────────────────────────────┘
```

---

## 🔐 Security Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      SECURITY LAYERS                        │
└─────────────────────────────────────────────────────────────┘

Layer 1: FRONTEND AUTHENTICATION
┌──────────────────────────────────────┐
│  • JWT Token in cookies              │
│  • Role-based route protection       │
│  • Middleware checks on page load    │
└────────────┬─────────────────────────┘
             │
             ▼
Layer 2: API AUTHENTICATION
┌──────────────────────────────────────┐
│  • Supabase Auth verification        │
│  • Token validation on each request  │
│  • Session management                │
└────────────┬─────────────────────────┘
             │
             ▼
Layer 3: ROW LEVEL SECURITY (RLS)
┌──────────────────────────────────────┐
│  Database Policies:                  │
│                                      │
│  Students can only:                  │
│  • View own bookings                 │
│  • Create own bookings               │
│  • Update own profile                │
│                                      │
│  Tutors can only:                    │
│  • View bookings where tutor_id      │
│  • Update own profile                │
│  • Upload to own folder              │
│                                      │
│  Admins can:                         │
│  • View all records                  │
│  • Update verification status        │
│  • View all documents                │
└────────────┬─────────────────────────┘
             │
             ▼
Layer 4: FILE STORAGE SECURITY
┌──────────────────────────────────────┐
│  Public Bucket (avatars):            │
│  • Anyone can view                   │
│  • Only owner can upload             │
│                                      │
│  Private Bucket (documents):         │
│  • Signed URLs (1-hour expiry)       │
│  • Tutors: own docs only             │
│  • Admins: all docs                  │
│  • Students: no access               │
└──────────────────────────────────────┘
```

---

## 💰 Payment Flow Diagram

```
BOOKING CREATION
       │
       ▼
┌──────────────────────┐
│ Student Books:       │
│ • Duration: 60 min   │
│ • Hourly Rate: RM30  │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────────────────────┐
│ AUTOMATIC CALCULATION                │
│                                      │
│  Total Amount = (30 ÷ 60) × 60      │
│               = RM30                 │
│                                      │
│  Platform Fee = RM30 × 10%          │
│               = RM3                  │
│                                      │
│  Tutor Earning = RM30 - RM3         │
│                = RM27                │
└──────┬───────────────────────────────┘
       │
       ▼
┌──────────────────────┐
│ Booking Created      │
│ • total_amount: 30   │
│ • platform_fee: 3    │
│ • tutor_earning: 27  │
└──────┬───────────────┘
       │
       ▼
   Class Completed
       │
       ▼
┌──────────────────────┐
│ Earnings Updated     │
│ • Tutor's total +=27 │
│ • Platform +=3       │
└──────────────────────┘

REVENUE BREAKDOWN (Monthly):
┌────────────────────────────┐
│ 3,200 classes completed    │
│ Average booking: RM15      │
│                            │
│ Gross Revenue: RM48,000    │
│ ├─ Tutors: RM43,200 (90%) │
│ └─ Platform: RM4,800 (10%)│
└────────────────────────────┘
```

---

## 🔄 Real-Time Architecture

```
┌────────────────────────────────────────────────────┐
│              REAL-TIME FLOW                        │
└────────────────────────────────────────────────────┘

   USER A (Student)           USER B (Tutor)
        │                           │
        │    ┌─────────────┐        │
        ├───▶│   CLIENT    │◀───────┤
        │    │  (Browser)  │        │
        │    └──────┬──────┘        │
        │           │               │
        │           ▼               │
        │    ┌─────────────┐        │
        │    │  WebSocket  │        │
        │    │ Connection  │        │
        │    └──────┬──────┘        │
        │           │               │
        │           ▼               │
        │    ┌─────────────┐        │
        │    │  Supabase   │        │
        │    │  Realtime   │        │
        │    │   Server    │        │
        │    └──────┬──────┘        │
        │           │               │
        │           ▼               │
        │    ┌─────────────┐        │
        │    │ PostgreSQL  │        │
        │    │  Database   │        │
        │    │             │        │
        │    │ • messages  │        │
        │    │ • bookings  │        │
        │    │ • notifs    │        │
        │    └─────────────┘        │
        │                           │
        ▼                           ▼

EXAMPLE: CHAT MESSAGE FLOW
        
Student types message
        │
        ▼
INSERT into messages table
        │
        ▼
PostgreSQL triggers change notification
        │
        ▼
Realtime server broadcasts to subscribers
        │
        ├─────────────────┬─────────────────┐
        │                 │                 │
        ▼                 ▼                 ▼
  Student's           Tutor's          Admin
   browser            browser         (if watching)
        │                 │
        │                 │
Message appears    Message appears
immediately        immediately
(no refresh needed)
```

---

## 📊 Status Transition Diagram

```
BOOKING STATUS FLOW

    ┌──────────────────┐
    │  Booking Created │
    │  status: null    │
    └────────┬─────────┘
             │
             ▼
    ┌──────────────────┐
    │    PENDING       │
    │ (Waiting for     │
    │  tutor response) │
    └────┬──────────┬──┘
         │          │
    Accept      Reject
         │          │
         ▼          ▼
    ┌────────┐  ┌─────────┐
    │ACCEPTED│  │REJECTED │
    │        │  │ (End)   │
    └───┬────┘  └─────────┘
        │
    Tutor clicks
    "Start Class"
        │
        ▼
    ┌──────────────┐
    │ IN_PROGRESS  │
    │ (Timer runs) │
    └──────┬───────┘
           │
    Timer expires
    or manual end
           │
           ▼
    ┌──────────────┐
    │  COMPLETED   │
    │ (Ratings)    │
    └──────────────┘
```

---

## 🗺️ File Structure Diagram

```
quicktutor-web/
│
├── app/                          # Next.js App Router
│   ├── globals.css
│   ├── layout.tsx
│   ├── page.tsx                  # Landing page
│   │
│   ├── auth/                     # Authentication pages
│   │   ├── callback/
│   │   └── error/
│   │
│   ├── login/                    # Login pages
│   │   └── page.tsx
│   │
│   ├── signup/                   # Signup pages
│   │   └── page.tsx
│   │
│   ├── student/                  # Student section (Blue)
│   │   ├── dashboard/
│   │   ├── bookings/
│   │   ├── profile/
│   │   ├── virtual-tutor/
│   │   └── classroom/[id]/
│   │
│   ├── tutor/                    # Tutor section (Green)
│   │   ├── dashboard/
│   │   ├── bookings/
│   │   ├── profile/
│   │   │   ├── documents/        # Document upload
│   │   │   └── onboarding/
│   │   └── classroom/[id]/
│   │
│   ├── admin/                    # Admin section (Orange)
│   │   ├── (protected)/          # Protected routes
│   │   │   ├── dashboard/
│   │   │   ├── tutor-applications/
│   │   │   ├── bookings/
│   │   │   └── reports/
│   │   └── login/
│   │
│   └── api/                      # API Routes (5%)
│       ├── virtual-tutor/
│       ├── livekit/
│       ├── payment/
│       └── notifications/
│
├── components/                   # Reusable components
│   ├── Navbar.tsx
│   ├── BookingCard.tsx
│   ├── RatingStars.tsx
│   ├── Timer.tsx
│   ├── ChatMessage.tsx
│   ├── TutorCard.tsx
│   ├── ReapplyButton.tsx
│   └── ...
│
├── lib/                          # Utilities
│   ├── supabase/
│   │   ├── client.ts
│   │   └── server.ts
│   ├── auth.ts
│   └── utils.ts
│
├── supabase/                     # Database files
│   ├── schema.sql
│   ├── rls.sql
│   └── storage-bucket-setup.sql
│
├── public/                       # Static assets
│
├── .env.local                    # Environment variables
├── next.config.js
├── package.json
├── tailwind.config.ts
└── tsconfig.json
```

---

## 🎯 Data Flow Example: Complete Booking Cycle

```
STEP 1: BOOKING REQUEST
┌─────────────┐
│   Student   │
└──────┬──────┘
       │ 1. Clicks "Book Now"
       │
       ▼
┌──────────────────────────┐
│  Frontend (Next.js)      │
│  • Validates form        │
│  • Calculates price      │
└──────┬───────────────────┘
       │ 2. POST /api/bookings
       │
       ▼
┌──────────────────────────┐
│  Supabase Client         │
│  • INSERT into bookings  │
│  • status = 'pending'    │
└──────┬───────────────────┘
       │ 3. Database write
       │
       ▼
┌──────────────────────────┐
│  PostgreSQL Database     │
│  • New booking created   │
│  • Triggers notification │
└──────┬───────────────────┘
       │ 4. Real-time broadcast
       │
       ▼
┌──────────────────────────┐
│  Tutor's Browser         │
│  • Receives notification │
│  • Shows booking request │
└──────────────────────────┘

STEP 2: TUTOR ACCEPTS
┌─────────────┐
│    Tutor    │
└──────┬──────┘
       │ 5. Clicks "Accept"
       │
       ▼
┌──────────────────────────┐
│  UPDATE bookings         │
│  • status = 'accepted'   │
└──────┬───────────────────┘
       │ 6. Real-time update
       │
       ▼
┌──────────────────────────┐
│  Student's Browser       │
│  • Notification appears  │
│  • Status updates        │
└──────────────────────────┘

STEP 3: CLASS SESSION
┌─────────────┐
│    Tutor    │
└──────┬──────┘
       │ 7. Clicks "Start Class"
       │
       ▼
┌──────────────────────────┐
│  UPDATE bookings         │
│  • status = 'in_progress'│
│  • start_time = now()    │
└──────┬───────────────────┘
       │ 8. Redirect both users
       │
       ▼
┌──────────────────────────┐
│  Classroom Page          │
│  • Both users see chat   │
│  • Timer starts          │
│  • Real-time messages    │
└──────────────────────────┘

STEP 4: CHAT MESSAGES
┌─────────────┐          ┌─────────────┐
│   Student   │          │    Tutor    │
└──────┬──────┘          └──────┬──────┘
       │ 9. Types message       │
       │                        │
       ▼                        │
┌──────────────────────┐        │
│ INSERT into messages │        │
└──────┬───────────────┘        │
       │                        │
       │ 10. Real-time          │
       │     broadcast          │
       │                        │
       └───────────────────────▶│
              Message appears    │
              instantly          │

STEP 5: CLASS ENDS
       Timer reaches 0:00
              or
       Tutor clicks "End Class"
              │
              ▼
       ┌──────────────────┐
       │ UPDATE bookings  │
       │ • status = 'done'│
       │ • end_time=now() │
       └────────┬─────────┘
                │
                ▼
       Both users redirected
       to rating pages

STEP 6: RATINGS
┌─────────────┐          ┌─────────────┐
│   Student   │          │    Tutor    │
│  rates      │          │  rates      │
│  tutor      │          │  student    │
└──────┬──────┘          └──────┬──────┘
       │                        │
       ▼                        ▼
┌──────────────┐        ┌──────────────────┐
│INSERT rating │        │INSERT tutor_     │
│              │        │student_rating    │
└──────┬───────┘        └──────┬───────────┘
       │                       │
       └───────────┬───────────┘
                   │
                   ▼
            ┌──────────────┐
            │UPDATE profiles│
            │ • rating_avg │
            │ • rating_cnt │
            └──────────────┘
```

---

## 🎨 UI Component Hierarchy

```
App Layout
│
├── Navbar
│   ├── Logo
│   ├── Navigation Links (role-based)
│   ├── Profile Avatar
│   └── Logout Button
│
└── Page Content
    │
    ├── Student Dashboard
    │   ├── Header
    │   ├── Available Tutors Section
    │   │   ├── Filters (Grade, Subject, Language)
    │   │   └── Tutor Cards Grid
    │   │       └── TutorCard
    │   │           ├── Avatar
    │   │           ├── Name & Rating
    │   │           ├── Subjects/Grades/Languages
    │   │           ├── Hourly Rate
    │   │           └── Book Button
    │   │
    │   └── Booking History
    │       └── BookingCard
    │           ├── Tutor Info
    │           ├── Session Details
    │           ├── Status Badge
    │           └── Actions
    │
    ├── Tutor Dashboard
    │   ├── Online Toggle
    │   ├── Statistics Cards
    │   ├── Pending Requests
    │   │   └── BookingRequestCard
    │   │       ├── Student Info
    │   │       ├── Details
    │   │       └── Accept/Reject
    │   │
    │   └── Completed Classes
    │
    ├── Admin Dashboard
    │   ├── Statistics Overview
    │   ├── Tutor Applications
    │   │   └── ApplicationCard
    │   │       ├── Tutor Info
    │   │       ├── Status Badge
    │   │       └── Review Button
    │   │
    │   └── Application Detail
    │       ├── Profile Info
    │       ├── Documents Section
    │       │   └── Document Viewer (Signed URLs)
    │       └── Approval Actions
    │
    └── Classroom
        ├── Header (Participants)
        ├── Timer Display
        ├── Chat Window
        │   └── MessageList
        │       └── ChatMessage
        │           ├── Avatar
        │           ├── Name
        │           ├── Content
        │           └── Timestamp
        ├── Input Box
        └── Controls (End Class, Early End Request)
```

---

## 📱 Responsive Design Breakpoints

```
Mobile          Tablet           Desktop          Wide
(<640px)       (640-1024px)     (1024-1536px)    (>1536px)

┌─────┐        ┌──────────┐     ┌──────────────┐  ┌────────────────┐
│ 1   │        │  1    1  │     │  1    1    1 │  │  1   1   1   1 │
│ Col │        │  Column  │     │   3 Columns  │  │   4 Columns    │
│     │        │          │     │              │  │                │
│ ↓   │        │    ↓     │     │      ↓       │  │       ↓        │
│     │        │          │     │              │  │                │
└─────┘        └──────────┘     └──────────────┘  └────────────────┘

Tutor Cards:   Tutor Cards:     Tutor Cards:      Tutor Cards:
Stack          2 per row        3 per row         4 per row
vertically                                        

Filters:       Filters:         Filters:          Filters:
Dropdown       Inline           Inline            Inline
menu                                               
```

---

These visual diagrams should help you explain the system architecture, user flows, and data structures during your presentation! 🚀

Use them as reference when drawing on a whiteboard or creating presentation slides.
