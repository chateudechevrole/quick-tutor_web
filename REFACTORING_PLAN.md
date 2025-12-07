# Refactoring Plan: General Tutor → English Speaking Practice Platform

## Overview
This document outlines the files and changes needed to pivot from a "General School Subject Tutor" platform to an "English Speaking Practice Platform."

---

## Phase 1: Remove Subject-Related Functionality

### Files to Modify/Remove:

#### 1. **Onboarding Pages** (Remove subject selection)
- `app/student/profile/onboarding/page.tsx`
  - Remove: `SUBJECT_OPTIONS` array
  - Remove: `preferredSubjects` state and UI
  - Keep: `preferredLanguages` (but simplify to English-focused)
  - Keep: `gradeLevel` (optional, for age-appropriate content)

- `app/tutor/profile/onboarding/page.tsx`
  - Remove: `SUBJECT_OPTIONS` array
  - Remove: `subjects` state and UI
  - Replace with: **Accent/Region** selection (e.g., "British", "American", "Australian", "Malaysian")
  - Keep: `grades` (for age groups they teach)
  - Keep: `languages` (but focus on English variants)

#### 2. **Profile Forms** (Update to English-focused)
- `components/ProfileForm.tsx`
  - Remove: Subject selection UI
  - Add: Accent/Region field for tutors
  - Update: Language options to English variants only

#### 3. **Booking Form** (Simplify to English speaking)
- `components/BookingForm.tsx`
  - Remove: `subject` field (line 23, 120-135)
  - Remove: `tutorSubjects` prop
  - Keep: `durationMinutes`
  - Keep: `language` (but default to "English")
  - Update validation (line 43): Remove subject requirement
  - Update booking creation (line 67): Remove subject field

#### 4. **Student Dashboard** (Remove subject filters)
- `app/student/home/StudentDashboardClient.tsx`
  - Remove: `SUBJECTS` array (line 37-40)
  - Remove: `selectedSubject` state (line 49)
  - Remove: Subject filter dropdown (line 130-143)
  - Update: Filter logic (line 77) - remove subject filtering
  - Replace filters with: **Accent/Region** filter for tutors
  - Update tutor card display: Remove "Subjects" line, add "Accent/Region"

#### 5. **Tutor Profile Display**
- `app/student/tutor/[tutorId]/page.tsx`
  - Remove: Subject display
  - Add: Accent/Region display
  - Update: Bio to focus on English teaching experience

#### 6. **Database Schema** (Migration needed)
- `supabase/schema.sql`
  - **tutor_profiles table**: 
    - Keep `subjects` column (for backward compatibility, but deprecate)
    - Add: `accent_region TEXT` (e.g., "British", "American", "Australian")
    - Add: `specialization TEXT` (e.g., "Conversational", "Business English", "IELTS Prep")
  - **student_profiles table**:
    - Keep `preferred_subjects` (deprecate)
    - Add: `english_level TEXT` (e.g., "Beginner", "Intermediate", "Advanced")
  - **bookings table**:
    - Keep `subject` column (deprecate, set to "English Speaking" by default)
    - Add: `session_type TEXT` (e.g., "Conversation Practice", "Pronunciation", "Grammar")

---

## Phase 2: Implement AI Tutor (Free/Default)

### Files to Modify:

#### 1. **AI Tutor API** (Already exists, needs prompt update)
- `app/api/virtual-tutor/route.ts`
  - ✅ Already exists
  - **Update system prompt**: Change from "English tutor for Malaysian kids" to "Conversational English partner"
  - **Enhance**: Add grammar correction, vocabulary suggestions, pronunciation tips
  - **Add**: Conversation topics/themes (already has themes, but make them English-focused)

#### 2. **AI Tutor UI** (Already exists, enhance)
- `app/student/virtual-tutor/page.tsx` ✅ Already exists
- `app/student/virtual-tutor/VirtualTutorClient.tsx` ✅ Already exists
  - **Enhance**: Add "Voice Mode" toggle (already has speech recognition)
  - **Add**: Conversation difficulty selector (Beginner/Intermediate/Advanced)
  - **Add**: Topic categories (Daily Life, Business, Travel, etc.)

#### 3. **Student Dashboard** (Split screen: AI vs Human)
- `app/student/home/page.tsx`
  - **Update**: Split the page into two sections:
    - Left: "Start AI Conversation" (link to `/student/virtual-tutor`)
    - Right: "Find a Human Tutor" (premium, requires payment check)
  - Add: Payment status check before showing human tutors

---

## Phase 3: Implement Premium Human Tutor (Payment Gate)

### Files to Create:

#### 1. **Payment Integration**
- `app/api/payment/create-session/route.ts` (NEW)
  - Integrate Stripe Checkout
  - Create payment session
  - Link to user account

- `app/api/payment/verify/route.ts` (NEW)
  - Verify payment completion
  - Update user subscription status
  - Grant access to human tutors

#### 2. **Subscription/Payment Status**
- `lib/payment.ts` (NEW)
  - Check if user has active subscription
  - Payment status helpers

#### 3. **Premium Tutor Directory**
- `app/student/tutors/page.tsx` (NEW or modify existing)
  - List all human tutors
  - Filter by: Accent/Region, Rating, Price
  - Show: Name, Accent, Rating, Hourly Rate
  - **Payment Gate**: Check subscription before allowing booking

#### 4. **Payment Page**
- `app/student/payment/page.tsx` (NEW)
  - Display pricing plans
  - Stripe Checkout integration
  - Subscription management

#### 5. **Database Schema Updates**
- Add `subscriptions` table:
```sql
CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('active', 'cancelled', 'expired')),
  plan_type TEXT NOT NULL CHECK (plan_type IN ('monthly', 'yearly')),
  stripe_subscription_id TEXT,
  current_period_end TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

## Phase 4: UI/UX Updates

### Files to Modify:

#### 1. **Landing Page**
- `app/page.tsx`
  - **Change title**: "QuickTutor" → "QuickTutor - Master English Speaking"
  - **Update tagline**: "Instant tutoring" → "Master English Speaking with AI & Expert Tutors"
  - **Update description**: Focus on English speaking practice
  - **Add**: Two CTA buttons: "Start Free AI Practice" and "Book Premium Tutor"

#### 2. **Metadata**
- `app/layout.tsx`
  - Update: `title` and `description` to focus on English speaking

#### 3. **Student Dashboard Layout**
- `app/student/home/page.tsx`
  - **New Layout**: Split screen
    - **Left Panel (50%)**: 
      - Large "Start AI Conversation" button
      - Quick stats (sessions completed, words learned)
      - Recent conversation history
    - **Right Panel (50%)**:
      - "Find a Human Tutor" section
      - Payment status indicator
      - "Upgrade to Premium" button if not subscribed
      - Tutor directory (if subscribed)

#### 4. **Navigation**
- `components/Navbar.tsx`
  - Add: "AI Practice" link (always visible)
  - Add: "Premium Tutors" link (only if subscribed or show "Upgrade" badge)

---

## Phase 5: Database Migrations

### SQL Migration Script Needed:

```sql
-- 1. Add new columns to tutor_profiles
ALTER TABLE tutor_profiles 
ADD COLUMN accent_region TEXT,
ADD COLUMN specialization TEXT;

-- 2. Add new columns to student_profiles
ALTER TABLE student_profiles 
ADD COLUMN english_level TEXT;

-- 3. Add new column to bookings
ALTER TABLE bookings 
ADD COLUMN session_type TEXT;

-- 4. Create subscriptions table
CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('active', 'cancelled', 'expired')),
  plan_type TEXT NOT NULL CHECK (plan_type IN ('monthly', 'yearly')),
  stripe_subscription_id TEXT,
  current_period_end TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Set default subject to "English Speaking" for existing bookings
UPDATE bookings SET subject = 'English Speaking' WHERE subject IS NULL;
```

---

## Implementation Priority Order

### **Step 1: Foundation (Remove Subjects)**
1. Update database schema (add new columns)
2. Remove subject selection from onboarding pages
3. Remove subject from booking form
4. Update student dashboard filters

### **Step 2: AI Tutor Enhancement**
1. Update AI tutor prompt for conversational focus
2. Enhance AI tutor UI with difficulty levels
3. Add voice mode toggle (if not already present)

### **Step 3: Premium Gate**
1. Create subscriptions table
2. Implement payment check middleware
3. Create payment pages
4. Integrate Stripe

### **Step 4: UI/UX Polish**
1. Update landing page
2. Redesign student dashboard (split screen)
3. Update navigation
4. Update all copy/text to English-focused

---

## Files Summary

### **Files to DELETE:**
- None (we'll deprecate, not delete, for backward compatibility)

### **Files to CREATE:**
1. `app/api/payment/create-session/route.ts`
2. `app/api/payment/verify/route.ts`
3. `app/student/payment/page.tsx`
4. `app/student/tutors/page.tsx` (or modify existing)
5. `lib/payment.ts`
6. `supabase/migrations/add_english_speaking_fields.sql`

### **Files to MODIFY:**
1. `app/page.tsx` - Landing page
2. `app/layout.tsx` - Metadata
3. `app/student/home/page.tsx` - Dashboard layout
4. `app/student/home/StudentDashboardClient.tsx` - Remove subject filters
5. `app/student/profile/onboarding/page.tsx` - Remove subjects
6. `app/tutor/profile/onboarding/page.tsx` - Replace subjects with accent/region
7. `components/BookingForm.tsx` - Remove subject field
8. `components/ProfileForm.tsx` - Update to English-focused
9. `app/student/tutor/[tutorId]/page.tsx` - Show accent instead of subjects
10. `app/api/virtual-tutor/route.ts` - Update prompt
11. `components/Navbar.tsx` - Add AI Practice link

---

## Testing Checklist

- [ ] Student can complete onboarding without selecting subjects
- [ ] Tutor can set accent/region instead of subjects
- [ ] Booking form works without subject selection
- [ ] AI tutor provides conversational English practice
- [ ] Payment gate blocks access to human tutors
- [ ] Stripe integration works
- [ ] Subscribed users can book human tutors
- [ ] Dashboard shows split screen (AI vs Premium)
- [ ] All subject-related UI is removed or hidden

---

## Notes

- Keep database columns for backward compatibility (don't delete, just deprecate)
- Gradual migration: Old bookings can still have subjects, new ones won't
- Consider data migration script for existing users
- Payment integration requires Stripe account setup
- Consider free trial period for premium features

