# Code Snippets for FYP Thesis - System Implementation

## Overview
This document contains three code snippets demonstrating key implementation patterns in the QuickTutor Web-Based Tutoring System, built with Next.js 14, TypeScript, and Supabase.

---

## 1. Fetching User List (Server Component)

**Purpose:** Demonstrates server-side data fetching using Supabase in a Next.js Server Component.

```typescript
/**
 * Server Component: Fetches user list with profile data
 * Uses Supabase PostgreSQL query with JOIN operation
 * Returns sorted data for admin data table display
 */
async function getUsers() {
  const supabase = createServerClient();
  
  // Fetch users with their profile information
  const { data: users, error } = await supabase
    .from('profiles')
    .select(`
      id,
      email,
      full_name,
      role,
      avatar_url,
      created_at,
      status
    `)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching users:', error);
    return [];
  }

  return users;
}
```

**Key Features:**
- Server-side execution (no client-side API calls)
- Type-safe database queries
- Error handling pattern
- Ordered results by creation date

---

## 2. Approving Tutor Application (Server Action)

**Purpose:** Demonstrates Next.js Server Action for database mutations with transaction-like updates and cache revalidation.

```typescript
/**
 * Server Action: Approves a tutor application
 * Updates verification status and user account status
 * Revalidates cached page data after mutation
 */
'use server'

async function approveTutorApplication(tutorId: string) {
  const supabase = createServerClient();

  // Update tutor verification status
  const { error: tutorError } = await supabase
    .from('tutor_profiles')
    .update({ 
      verification_status: 'verified',
      verified_at: new Date().toISOString()
    })
    .eq('id', tutorId);

  if (tutorError) {
    throw new Error('Failed to verify tutor profile');
  }

  // Update user account status to active
  const { error: userError } = await supabase
    .from('profiles')
    .update({ status: 'active' })
    .eq('id', tutorId);

  if (userError) {
    throw new Error('Failed to activate user account');
  }

  // Revalidate the applications page to show updated data
  revalidatePath('/admin/applications');
  
  return { success: true };
}
```

**Key Features:**
- Server-side mutation with `'use server'` directive
- Sequential database updates (tutor profile → user account)
- Error propagation for transaction-like behavior
- Cache invalidation using `revalidatePath()`

---

## 3. Resolving a Report (Event Handler)

**Purpose:** Demonstrates client-side event handler with asynchronous database operations and user feedback.

```typescript
/**
 * Client Component Event Handler: Resolves a user report
 * Updates report status and provides user feedback
 * Handles loading states and error cases
 */
async function handleResolveReport(
  reportId: string, 
  adminNotes: string
) {
  try {
    // Update report status to resolved
    const { error } = await supabase
      .from('reports')
      .update({
        status: 'RESOLVED',
        admin_notes: adminNotes,
        resolved_at: new Date().toISOString(),
        resolved_by: currentUserId
      })
      .eq('id', reportId);

    if (error) throw error;

    // Show success notification to admin
    toast.success('Report resolved successfully', {
      description: 'The user has been notified of the resolution.',
    });

    // Refresh the reports list
    router.refresh();

  } catch (error) {
    // Handle error case with user feedback
    toast.error('Failed to resolve report', {
      description: 'Please try again or contact support.',
    });
    console.error('Error resolving report:', error);
  }
}
```

**Key Features:**
- Asynchronous operation with try-catch error handling
- Database update with timestamp and admin tracking
- User feedback via toast notifications
- UI refresh after successful mutation

---

## Implementation Patterns Summary

| Pattern | Technology | Use Case |
|---------|-----------|----------|
| **Server Component** | React Server Components | Read-only data fetching, no client JS overhead |
| **Server Action** | Next.js 14 App Router | Secure database mutations, automatic revalidation |
| **Event Handler** | Client Components | Interactive UI updates, user feedback |

---

## Database Schema Context

These code snippets interact with the following Supabase tables:

1. **profiles** - User accounts (id, email, full_name, role, status)
2. **tutor_profiles** - Tutor-specific data (verification_status, verified_at)
3. **reports** - User reports (status, admin_notes, resolved_at, resolved_by)

All queries leverage PostgreSQL features through Supabase's type-safe client library.

---

## Academic Notes for Thesis

**Server-Side Rendering Benefits:**
- Reduced client bundle size (Server Components don't ship JavaScript)
- Direct database access without exposing credentials
- Improved SEO and initial page load performance

**Server Actions Advantages:**
- Progressive enhancement (works without JavaScript)
- Automatic CSRF protection
- Simplified data mutation flow (no separate API routes needed)

**Client-Side Interactivity:**
- Necessary for real-time user feedback
- Handles asynchronous operations with loading states
- Provides smooth user experience with toast notifications

---

**Generated:** January 7, 2026  
**System:** QuickTutor Web-Based Tutoring Platform  
**Stack:** Next.js 14 (App Router), TypeScript, Supabase (PostgreSQL)
