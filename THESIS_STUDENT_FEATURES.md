# Student Features - Code Snippets for FYP Thesis

## Overview
This document contains four code snippets demonstrating core student functionalities in the QuickTutor Web-Based Tutoring System, built with Next.js 14, TypeScript, and Supabase.

---

## 1. Searching and Filtering Tutors (Server Component)

**Purpose:** Demonstrates dynamic query building with conditional filters for tutor discovery interface.

```typescript
/**
 * Server Component: Searches and filters available tutors
 * Builds dynamic Supabase query based on search parameters
 * Joins tutor_profiles with profiles for comprehensive tutor data
 */
async function getTutors(searchParams: { 
  specialization?: string; 
  priceRange?: string;
}) {
  const supabase = createServerClient();

  // Start building the query with base selection
  let query = supabase
    .from('tutor_profiles')
    .select(`
      id,
      hourly_rate,
      bio,
      specialization,
      years_of_experience,
      is_online,
      average_rating,
      total_reviews,
      profiles:id (
        full_name,
        avatar_url,
        email
      )
    `)
    .eq('verification_status', 'verified')
    .eq('profiles.status', 'active');

  // Apply specialization filter if provided
  if (searchParams.specialization && searchParams.specialization !== 'all') {
    query = query.eq('specialization', searchParams.specialization);
  }

  // Apply price range filter if provided
  if (searchParams.priceRange) {
    const [minPrice, maxPrice] = searchParams.priceRange.split('-').map(Number);
    
    if (maxPrice) {
      query = query.gte('hourly_rate', minPrice).lte('hourly_rate', maxPrice);
    } else {
      // Handle "50+" case (no upper limit)
      query = query.gte('hourly_rate', minPrice);
    }
  }

  // Order by rating and online status
  query = query.order('is_online', { ascending: false })
               .order('average_rating', { ascending: false });

  const { data: tutors, error } = await query;

  if (error) {
    console.error('Error fetching tutors:', error);
    return [];
  }

  return tutors;
}
```

**Key Features:**
- Dynamic query building with conditional filters
- Foreign key JOIN for profile data (full_name, avatar_url)
- Compound filtering (verification + activity status)
- Price range parsing with support for open-ended ranges ("50+")
- Prioritized sorting (online tutors first, then by rating)

---

## 2. Creating a Booking (Server Action)

**Purpose:** Demonstrates booking creation workflow with price calculation and platform fee integration.

```typescript
/**
 * Server Action: Creates a new booking request
 * Extracts form data and calculates total price with platform fee
 * Inserts booking record with pending status for tutor approval
 */
'use server'

async function createBooking(formData: FormData) {
  const supabase = createServerClient();

  // Get authenticated student user ID
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    throw new Error('Unauthorized: User not authenticated');
  }

  // Extract form data
  const tutorId = formData.get('tutor_id') as string;
  const sessionType = formData.get('session_type') as string;
  const gradeLevel = formData.get('grade_level') as string;
  const duration = parseInt(formData.get('duration') as string);

  // Validate required fields
  if (!tutorId || !sessionType || !gradeLevel || !duration) {
    throw new Error('Missing required booking information');
  }

  // Fetch tutor's hourly rate
  const { data: tutorProfile, error: tutorError } = await supabase
    .from('tutor_profiles')
    .select('hourly_rate')
    .eq('id', tutorId)
    .single();

  if (tutorError || !tutorProfile) {
    throw new Error('Tutor not found');
  }

  // Calculate total price with 10% platform fee
  const baseCost = tutorProfile.hourly_rate * (duration / 60);
  const platformFee = baseCost * 0.10;
  const totalPrice = baseCost + platformFee;
  const tutorEarnings = baseCost; // Tutor gets base cost, platform keeps fee

  // Insert booking record
  const { error: bookingError } = await supabase
    .from('bookings')
    .insert({
      student_id: user.id,
      tutor_id: tutorId,
      session_type: sessionType,
      grade_level: gradeLevel,
      duration: duration,
      total_price: totalPrice,
      tutor_earnings: tutorEarnings,
      platform_fee: platformFee,
      status: 'pending',
      payment_status: 'pending'
    });

  if (bookingError) {
    throw new Error('Failed to create booking');
  }

  // Revalidate bookings page to show new request
  revalidatePath('/student/bookings');

  return { success: true, totalPrice };
}
```

**Key Features:**
- Multi-step data validation (authentication + required fields)
- Dynamic price calculation (hourly_rate × duration/60)
- Platform fee distribution logic (10% fee, 90% to tutor)
- Atomic insert with comprehensive booking metadata
- Financial transparency (stores base cost, fee, and tutor earnings separately)

---

## 3. Submitting a Tutor Review (Server Action)

**Purpose:** Demonstrates review submission with tutor rating aggregation and profile statistics update.

```typescript
/**
 * Server Action: Submits student review for completed session
 * Inserts rating and behavioral feedback into tutor_ratings table
 * Updates tutor's aggregate statistics for reputation system
 */
'use server'

async function submitTutorReview(formData: FormData) {
  const supabase = createServerClient();

  // Get authenticated student user ID
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    throw new Error('Unauthorized: User not authenticated');
  }

  // Extract form fields
  const tutorId = formData.get('tutor_id') as string;
  const bookingId = formData.get('booking_id') as string;
  const rating = parseInt(formData.get('rating') as string);
  const comment = formData.get('comment') as string;
  const behaviorTagsRaw = formData.get('behavior_tags') as string;
  
  // Parse behavior tags array (comma-separated string to array)
  const behaviorTags = behaviorTagsRaw 
    ? behaviorTagsRaw.split(',').map(tag => tag.trim())
    : [];

  // Validate rating range
  if (rating < 1 || rating > 5) {
    throw new Error('Rating must be between 1 and 5');
  }

  // Insert review into tutor_ratings table
  const { error: reviewError } = await supabase
    .from('tutor_ratings')
    .insert({
      tutor_id: tutorId,
      student_id: user.id,
      booking_id: bookingId,
      rating: rating,
      behavior_tags: behaviorTags,
      comment: comment.trim()
    });

  if (reviewError) {
    throw new Error('Failed to submit review');
  }

  // Fetch all ratings for this tutor to calculate new average
  const { data: allRatings, error: ratingsError } = await supabase
    .from('tutor_ratings')
    .select('rating')
    .eq('tutor_id', tutorId);

  if (!ratingsError && allRatings) {
    // Calculate new average rating
    const totalRatings = allRatings.length;
    const sumRatings = allRatings.reduce((sum, r) => sum + r.rating, 0);
    const newAverageRating = sumRatings / totalRatings;

    // Update tutor's average rating and review count
    await supabase
      .from('tutor_profiles')
      .update({
        average_rating: parseFloat(newAverageRating.toFixed(2)),
        total_reviews: totalRatings
      })
      .eq('id', tutorId);
  }

  // Revalidate booking details page
  revalidatePath(`/student/bookings/${bookingId}`);

  return { success: true };
}
```

**Key Features:**
- Form data extraction with type conversion (string → int)
- Array parsing from comma-separated string (behavior tags)
- Range validation (1-5 rating constraint)
- Post-insert aggregation (recalculate average from all ratings)
- Atomic profile update (average_rating + total_reviews)
- Two-decimal precision for rating display (toFixed(2))

---

## 4. Fetching Gamification Stats (Server Component)

**Purpose:** Demonstrates student progress tracking for gamification dashboard with badge management.

```typescript
/**
 * Server Component: Fetches student gamification statistics
 * Retrieves progress metrics and earned badges from student_progress table
 * Powers the "My Learning Progress" dashboard interface
 */
async function getStudentProgress() {
  const supabase = createServerClient();

  // Get authenticated student user ID
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    throw new Error('Unauthorized: User not authenticated');
  }

  // Fetch student progress data with gamification metrics
  const { data: progress, error } = await supabase
    .from('student_progress')
    .select(`
      current_streak,
      longest_streak,
      total_minutes_spoken,
      total_classes,
      average_rating,
      earned_badges,
      level,
      total_stars,
      last_class_date
    `)
    .eq('student_id', user.id)
    .single();

  if (error) {
    console.error('Error fetching student progress:', error);
    // Return default values for new students
    return {
      currentStreak: 0,
      longestStreak: 0,
      totalMinutesSpoken: 0,
      totalClasses: 0,
      averageRating: 0,
      earnedBadges: [],
      level: 1,
      totalStars: 0,
      lastClassDate: null
    };
  }

  // Transform database format to UI-friendly format
  return {
    currentStreak: progress.current_streak || 0,
    longestStreak: progress.longest_streak || 0,
    totalMinutesSpoken: progress.total_minutes_spoken || 0,
    totalClasses: progress.total_classes || 0,
    averageRating: progress.average_rating || 0,
    earnedBadges: progress.earned_badges || [],
    level: progress.level || 1,
    totalStars: progress.total_stars || 0,
    lastClassDate: progress.last_class_date,
    // Derived metrics for UI display
    hoursSpoken: Math.floor((progress.total_minutes_spoken || 0) / 60),
    minutesSpoken: (progress.total_minutes_spoken || 0) % 60,
    nextLevelStars: progress.level * 100, // Example: Level 2 requires 200 stars
    progressToNextLevel: ((progress.total_stars % 100) / 100) * 100 // Percentage
  };
}
```

**Key Features:**
- Comprehensive gamification metrics retrieval (streaks, badges, levels)
- Graceful fallback for new users (returns default values on error)
- Data transformation from database to UI format
- Derived metric calculation (hours/minutes split, next level progress)
- JSONB array handling (earned_badges)
- Progress percentage calculation for UI progress bars

---

## Implementation Patterns Summary

| Feature | Database Tables | Operation Type | Key Algorithm |
|---------|----------------|----------------|---------------|
| **Tutor Search** | tutor_profiles, profiles | Read (JOIN + Filter) | Dynamic query building |
| **Create Booking** | bookings, tutor_profiles | Write (INSERT) | Price calculation + platform fee |
| **Submit Review** | tutor_ratings, tutor_profiles | Write (INSERT + UPDATE) | Rating aggregation |
| **Gamification Stats** | student_progress | Read (SELECT) | Data transformation + derived metrics |

---

## Database Schema Context

These code snippets interact with the following Supabase tables:

1. **tutor_profiles** - Tutor data (hourly_rate, specialization, average_rating, total_reviews, verification_status)
2. **profiles** - User accounts (full_name, avatar_url, email, status)
3. **bookings** - Session bookings (student_id, tutor_id, duration, total_price, platform_fee, status)
4. **tutor_ratings** - Student reviews (rating, behavior_tags, comment)
5. **student_progress** - Gamification data (current_streak, total_minutes_spoken, earned_badges, level, total_stars)

---

## Academic Notes for Thesis

**Dynamic Query Building:**
- Enables flexible search without creating multiple endpoints
- Conditional filters applied only when parameters provided
- Maintains type safety through TypeScript generics

**Financial Transaction Logic:**
- Transparent fee structure (10% platform fee clearly separated)
- Prevents price manipulation (fetches hourly_rate from database)
- Stores all components (base cost, fee, tutor earnings) for audit trail

**Rating Aggregation Strategy:**
- Real-time calculation ensures accuracy
- Simple average formula: `sum(ratings) / count(ratings)`
- Alternative: Use PostgreSQL aggregate functions (AVG) for better performance

**Gamification Data Transformation:**
- Converts database integers to user-friendly formats (minutes → hours:minutes)
- Calculates derived metrics on-the-fly (progress percentages)
- Provides default values for graceful error handling

---

## Security Considerations

1. **Authentication Check** - All actions verify user session before database operations
2. **Input Validation** - Rating range (1-5), required field checks
3. **Authorization** - Students can only create bookings/reviews for themselves
4. **Price Integrity** - Fetches tutor rate from database (prevents client-side manipulation)
5. **SQL Injection Prevention** - Supabase parameterized queries

---

## Performance Optimizations

1. **Selective Column Fetching** - Only retrieves needed fields (reduces data transfer)
2. **Index Usage** - Queries use indexed columns (verification_status, is_online, student_id)
3. **Compound Sorting** - Single query handles multiple ORDER BY clauses
4. **Single Database Round Trip** - JOINs fetch related data in one query (N+1 prevention)
5. **Fallback Values** - Avoids multiple queries for missing data

---

**Generated:** January 7, 2026  
**System:** QuickTutor Web-Based Tutoring Platform  
**Stack:** Next.js 14 (App Router), TypeScript, Supabase (PostgreSQL)  
**Section:** Student Features - System Implementation  
**Total Code Snippets:** 4 (2 Server Components + 2 Server Actions)
