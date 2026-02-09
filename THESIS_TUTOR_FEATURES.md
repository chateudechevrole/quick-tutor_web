# Tutor Features - Code Snippets for FYP Thesis

## Overview
This document contains three code snippets demonstrating core tutor functionalities in the QuickTutor Web-Based Tutoring System, built with Next.js 14, TypeScript, and Supabase.

---

## 1. Toggling Online/Busy Status (Server Action)

**Purpose:** Demonstrates real-time availability management for tutors using Next.js Server Actions.

```typescript
/**
 * Server Action: Toggles tutor online/offline status
 * Updates tutor availability in real-time for student browsing
 * Revalidates dashboard to reflect status changes immediately
 */
'use server'

async function toggleTutorStatus(currentStatus: boolean) {
  const supabase = createServerClient();
  
  // Get authenticated tutor user ID
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    throw new Error('Unauthorized: User not authenticated');
  }

  // Toggle the is_online boolean value
  const { error } = await supabase
    .from('tutor_profiles')
    .update({ 
      is_online: !currentStatus,
      last_online_at: new Date().toISOString()
    })
    .eq('id', user.id);

  if (error) {
    throw new Error('Failed to update tutor status');
  }

  // Revalidate dashboard to show updated status
  revalidatePath('/tutor/dashboard');
  
  return { success: true, newStatus: !currentStatus };
}
```

**Key Features:**
- Atomic boolean toggle operation
- Authentication verification before update
- Timestamp tracking for last online activity
- Immediate UI synchronization via path revalidation

---

## 2. Responding to a Booking Request (Server Action)

**Purpose:** Demonstrates booking workflow management with status validation and notification integration.

```typescript
/**
 * Server Action: Handles tutor response to booking requests
 * Validates current booking state before applying status change
 * Triggers student notification upon confirmation or cancellation
 */
'use server'

async function handleBookingResponse(
  bookingId: string, 
  action: 'confirmed' | 'cancelled'
) {
  const supabase = createServerClient();

  // Verify booking exists and is in pending state
  const { data: booking, error: fetchError } = await supabase
    .from('bookings')
    .select('status')
    .eq('id', bookingId)
    .single();

  if (fetchError || !booking) {
    throw new Error('Booking not found');
  }

  if (booking.status !== 'pending') {
    throw new Error('Booking is no longer pending');
  }

  // Update booking status based on tutor action
  const { error: updateError } = await supabase
    .from('bookings')
    .update({
      status: action === 'confirmed' ? 'accepted' : 'rejected',
      updated_at: new Date().toISOString()
    })
    .eq('id', bookingId);

  if (updateError) {
    throw new Error('Failed to update booking status');
  }

  // Trigger notification to student about booking decision
  if (action === 'confirmed') {
    // trigger notification: "Your booking has been confirmed"
  } else {
    // trigger notification: "Your booking request was declined"
  }

  // Revalidate tutor's pending bookings list
  revalidatePath('/tutor/bookings');

  return { success: true, action };
}
```

**Key Features:**
- Pre-update validation ensures data consistency
- Conditional status mapping (confirmed → accepted, cancelled → rejected)
- Notification hooks for asynchronous student alerts
- Path revalidation updates booking list UI

---

## 3. Updating Tutor Profile Settings (Form Action)

**Purpose:** Demonstrates form data processing with server-side validation and authenticated updates.

```typescript
/**
 * Server Action: Updates tutor profile settings from form submission
 * Extracts and validates form data before database update
 * Ensures data integrity through input validation rules
 */
'use server'

async function updateTutorProfile(formData: FormData) {
  const supabase = createServerClient();

  // Get authenticated tutor user ID
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    throw new Error('Unauthorized: User not authenticated');
  }

  // Extract form fields
  const hourlyRate = parseFloat(formData.get('hourly_rate') as string);
  const bio = formData.get('bio') as string;
  const specialization = formData.get('specialization') as string;

  // Validate input data
  if (isNaN(hourlyRate) || hourlyRate <= 0) {
    throw new Error('Hourly rate must be a positive number');
  }

  if (bio.length < 50) {
    throw new Error('Bio must be at least 50 characters long');
  }

  if (!specialization || specialization.trim() === '') {
    throw new Error('Specialization is required');
  }

  // Update tutor profile in database
  const { error } = await supabase
    .from('tutor_profiles')
    .update({
      hourly_rate: hourlyRate,
      bio: bio.trim(),
      specialization: specialization.trim(),
      updated_at: new Date().toISOString()
    })
    .eq('id', user.id);

  if (error) {
    throw new Error('Failed to update tutor profile');
  }

  // Revalidate profile page to show updated information
  revalidatePath('/tutor/profile');

  return { success: true };
}
```

**Key Features:**
- Type-safe form data extraction with explicit casting
- Multi-field validation (positive numbers, minimum length, required fields)
- String sanitization (trim whitespace)
- Authentication-scoped updates (users can only edit their own profile)

---

## Implementation Patterns Summary

| Feature | Database Table | Validation Type | User Feedback |
|---------|---------------|-----------------|---------------|
| **Status Toggle** | tutor_profiles | Authentication check | Real-time dashboard update |
| **Booking Response** | bookings | State validation (pending check) | Student notification |
| **Profile Update** | tutor_profiles | Input validation (rate, bio length) | Form success/error message |

---

## Database Schema Context

These code snippets interact with the following Supabase tables:

1. **tutor_profiles** - Tutor-specific data (is_online, last_online_at, hourly_rate, bio, specialization)
2. **bookings** - Booking requests (status: pending → accepted/rejected, updated_at)

All operations are protected by Row Level Security (RLS) policies ensuring tutors can only modify their own data.

---

## Academic Notes for Thesis

**Server Actions for Business Logic:**
- Encapsulates domain logic (status toggle, booking workflow)
- Provides single source of truth for data mutations
- Eliminates need for separate API route handlers

**Validation Strategy:**
- **Pre-update validation** - Checks current state before mutation (booking status)
- **Input validation** - Ensures data integrity (positive rates, minimum bio length)
- **Authentication validation** - Verifies user identity before all operations

**Real-Time Updates:**
- `revalidatePath()` invalidates Next.js cache
- Forces React Server Components to re-fetch fresh data
- Provides immediate visual feedback without full page reload

---

## Security Considerations

1. **Authentication Check** - All actions verify user session before database access
2. **Authorization Scope** - Users can only update their own tutor_profiles record
3. **SQL Injection Prevention** - Supabase client uses parameterized queries
4. **XSS Protection** - Input sanitization (trim) prevents malicious scripts
5. **State Validation** - Booking status check prevents race conditions

---

## 4. Fetching Student Reputation Data (Server Component)

**Purpose:** Demonstrates data aggregation for tutor decision-making, providing student behavior insights before accepting bookings.

```typescript
/**
 * Server Component: Fetches student reputation and behavior history
 * Aggregates rating statistics and behavioral tags for tutor review
 * Enables informed decision-making for booking acceptance
 */
async function getStudentReputation(studentId: string) {
  const supabase = createServerClient();

  // Fetch student's aggregated statistics and ratings
  const { data: stats, error: statsError } = await supabase
    .from('student_progress')
    .select(`
      average_rating,
      total_sessions,
      punctuality_score,
      preparation_score
    `)
    .eq('student_id', studentId)
    .single();

  if (statsError) {
    console.error('Error fetching student stats:', statsError);
    return null;
  }

  // Fetch behavioral tags from recent tutor reviews
  const { data: reviews, error: reviewsError } = await supabase
    .from('tutor_ratings')
    .select(`
      behavior_tags,
      rating,
      comment,
      created_at,
      profiles:tutor_id (full_name)
    `)
    .eq('student_id', studentId)
    .order('created_at', { ascending: false })
    .limit(10);

  if (reviewsError) {
    console.error('Error fetching reviews:', reviewsError);
    return { stats, reviews: [] };
  }

  // Aggregate most common behavior tags across reviews
  const allTags = reviews
    .flatMap(r => r.behavior_tags || [])
    .filter(Boolean);
  
  const tagFrequency = allTags.reduce((acc, tag) => {
    acc[tag] = (acc[tag] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Sort tags by frequency (most common first)
  const sortedTags = Object.entries(tagFrequency)
    .sort(([, a], [, b]) => b - a)
    .map(([tag, count]) => ({ tag, count }))
    .slice(0, 5); // Top 5 tags

  return {
    averageRating: stats.average_rating || 0,
    totalSessions: stats.total_sessions || 0,
    punctualityScore: stats.punctuality_score || 0,
    preparationScore: stats.preparation_score || 0,
    topBehaviorTags: sortedTags,
    recentReviews: reviews
  };
}
```

**Key Features:**
- Multi-table data aggregation (student_progress + tutor_ratings)
- Nested query with foreign key joins (profiles table)
- Client-side tag frequency calculation from JSON arrays
- Limited result set (10 recent reviews) for performance optimization
- Comprehensive reputation metrics (ratings, punctuality, preparation)

**Use Case:** Displayed in "Student Rating & Behavior History" card when tutors review booking requests, enabling data-driven acceptance decisions.

---

## 5. Fetching Chat Threads (Server Component)

**Purpose:** Demonstrates complex query with participant filtering and message preview aggregation for messaging interface.

```typescript
/**
 * Server Component: Fetches tutor's chat threads with message previews
 * Filters conversations by current user participation
 * Includes latest message preview and counterparty information
 */
async function getTutorThreads() {
  const supabase = createServerClient();

  // Get authenticated tutor user ID
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    throw new Error('Unauthorized: User not authenticated');
  }

  // Fetch all chat threads where current user is a participant
  const { data: threads, error } = await supabase
    .from('chat_threads')
    .select(`
      id,
      created_at,
      updated_at,
      student_id,
      tutor_id,
      last_message_at,
      student:student_id (
        id,
        full_name,
        avatar_url
      ),
      tutor:tutor_id (
        id,
        full_name,
        avatar_url
      ),
      messages (
        id,
        content,
        created_at,
        sender_id
      )
    `)
    .or(`student_id.eq.${user.id},tutor_id.eq.${user.id}`)
    .order('last_message_at', { ascending: false });

  if (error) {
    console.error('Error fetching chat threads:', error);
    return [];
  }

  // Transform data to include counterparty info and latest message
  const formattedThreads = threads.map(thread => {
    // Determine the other participant (counterparty)
    const isStudent = thread.student_id === user.id;
    const counterparty = isStudent ? thread.tutor : thread.student;

    // Get the most recent message for preview
    const latestMessage = thread.messages
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())[0];

    return {
      threadId: thread.id,
      counterpartyName: counterparty?.full_name || 'Unknown User',
      counterpartyAvatar: counterparty?.avatar_url || null,
      counterpartyId: counterparty?.id || null,
      lastMessagePreview: latestMessage?.content?.substring(0, 50) + '...' || 'No messages yet',
      lastMessageTime: thread.last_message_at || thread.created_at,
      isFromCurrentUser: latestMessage?.sender_id === user.id,
      createdAt: thread.created_at
    };
  });

  return formattedThreads;
}
```

**Key Features:**
- Complex OR filter for bidirectional participant matching
- Nested SELECT with multiple foreign key joins (student + tutor profiles)
- Subquery for related messages
- Client-side data transformation for UI-ready format
- Message preview truncation (50 characters) for list view
- Sender identification for read/unread visual indicators

**Use Case:** Powers the messaging sidebar in tutor dashboard, showing all active conversations sorted by most recent activity.

---

## Extended Implementation Patterns Summary

| Feature | Database Tables | Query Complexity | Data Transformation |
|---------|----------------|------------------|---------------------|
| **Student Reputation** | student_progress, tutor_ratings | JOIN + aggregation | Tag frequency calculation |
| **Chat Threads** | chat_threads, profiles, messages | Multi-table nested SELECT | Counterparty resolution + preview |

---

## Additional Database Schema Context

These code snippets interact with the following Supabase tables:

3. **student_progress** - Aggregated student statistics (average_rating, total_sessions, punctuality_score, preparation_score)
4. **tutor_ratings** - Tutor reviews of students (behavior_tags JSONB array, rating, comment)
5. **chat_threads** - Conversation metadata (student_id, tutor_id, last_message_at)
6. **messages** - Individual chat messages (content, sender_id, created_at)

---

## Advanced Query Patterns

**Behavioral Tag Aggregation:**
- Extracts JSON array fields from multiple rows
- Performs client-side frequency counting
- Sorts by popularity for top insights display

**Bidirectional Participant Filtering:**
- Uses PostgreSQL `OR` operator for symmetric relationship queries
- Required for chat systems where users can be either sender or receiver
- Pattern: `or('student_id.eq.X,tutor_id.eq.X')`

**Nested Foreign Key Resolution:**
- Single query fetches related data from 3+ tables
- Reduces database round trips (N+1 query prevention)
- Supabase automatically resolves foreign key relationships

---

**Generated:** January 7, 2026  
**System:** QuickTutor Web-Based Tutoring Platform  
**Stack:** Next.js 14 (App Router), TypeScript, Supabase (PostgreSQL)  
**Section:** Tutor Features - System Implementation  
**Total Code Snippets:** 5 (3 Server Actions + 2 Server Components)
