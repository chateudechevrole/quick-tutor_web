# Admin Moderation System - Complete Guide

## Overview

The Admin Moderation System provides tools for administrators to handle user reports and take appropriate actions against users who violate platform rules. This system includes warning messages, account suspension, and reactivation capabilities.

## Features Implemented

### 1. **Warning System** ⚠️
- Send custom warning messages to users
- Warnings appear in user's notification inbox
- Non-disruptive (user can still use platform)
- Tracked with report history

### 2. **Account Suspension** 🚫
- Temporarily disable user accounts
- Soft delete approach (data preserved)
- User redirected to suspension page
- Suspension reason stored and displayed
- Can be reversed by reactivation

### 3. **Account Reactivation** ✅
- Restore suspended accounts
- Optional reactivation note
- User notified of reactivation
- Full access restored

## Database Schema

### `profiles` Table
```sql
CREATE TABLE profiles (
  id UUID PRIMARY KEY,
  email TEXT,
  full_name TEXT,
  role TEXT,
  is_active BOOLEAN DEFAULT true,  -- ⭐ Suspension flag
  ...
);
```

### `notifications` Table
```sql
CREATE TABLE notifications (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES profiles(id),
  type TEXT,  -- 'warning', 'info', etc.
  title TEXT,
  message TEXT,
  read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ,
  ...
);
```

### `reports` Table
```sql
CREATE TABLE reports (
  id UUID PRIMARY KEY,
  reporter_id UUID,
  against_user_id UUID,  -- User being reported
  status TEXT,  -- 'pending', 'in_review', 'resolved', 'dismissed'
  admin_notes TEXT,
  ...
);
```

## Server Actions

### File: `lib/actions/admin.ts`

#### 1. `sendWarningToUser()`
```typescript
export async function sendWarningToUser(
  userId: string,
  warningMessage: string,
  reportId?: string
): Promise<AdminActionResult>
```

**Purpose**: Send warning notification to a user  
**Parameters**:
- `userId`: UUID of user to warn
- `warningMessage`: Custom warning text
- `reportId`: Optional - link warning to specific report

**Process**:
1. ✅ Verify current user is admin
2. ✅ Check target user exists
3. ✅ Create notification with type='warning'
4. ✅ Log admin action
5. ✅ Revalidate notifications page
6. ✅ Return success/error result

**Notification Created**:
```
Title: ⚠️ Warning from Administration
Message: [Custom warning text]
Type: warning
```

**Example Usage**:
```typescript
const result = await sendWarningToUser(
  'user-uuid-123',
  'You have violated our community guidelines by posting inappropriate content.',
  'report-uuid-456'
);

if (result.success) {
  console.log(result.message); // "Warning sent successfully"
}
```

#### 2. `suspendUser()`
```typescript
export async function suspendUser(
  userId: string,
  reason: string,
  reportId?: string
): Promise<AdminActionResult>
```

**Purpose**: Suspend user account (soft delete)  
**Parameters**:
- `userId`: UUID of user to suspend
- `reason`: Explanation for suspension
- `reportId`: Optional - link to report that triggered suspension

**Process**:
1. ✅ Verify current user is admin
2. ✅ Check target user exists and is currently active
3. ✅ Set `is_active = false` in profiles table
4. ✅ Create suspension notification
5. ✅ Log admin action
6. ✅ Revalidate user pages
7. ✅ Return success/error result

**Effect**:
- User's `is_active` flag set to `false`
- User immediately logged out on next page load
- Redirected to `/account-suspended` page
- All data preserved (soft delete)
- Can be reversed with reactivation

**Notification Created**:
```
Title: 🚫 Account Suspended
Message: Your account has been suspended. Reason: [Custom reason]
Type: warning
```

**Example Usage**:
```typescript
const result = await suspendUser(
  'user-uuid-123',
  'Multiple violations of community guidelines after previous warnings.',
  'report-uuid-456'
);

if (result.success) {
  console.log(result.message); // "User suspended successfully"
}
```

#### 3. `reactivateUser()`
```typescript
export async function reactivateUser(
  userId: string,
  note?: string
): Promise<AdminActionResult>
```

**Purpose**: Restore suspended user account  
**Parameters**:
- `userId`: UUID of user to reactivate
- `note`: Optional explanation for reactivation

**Process**:
1. ✅ Verify current user is admin
2. ✅ Check target user exists and is currently suspended
3. ✅ Set `is_active = true` in profiles table
4. ✅ Create reactivation notification
5. ✅ Log admin action
6. ✅ Revalidate user pages
7. ✅ Return success/error result

**Notification Created**:
```
Title: ✅ Account Reactivated
Message: Your account has been reactivated. [Optional note]
Type: info
```

**Example Usage**:
```typescript
const result = await reactivateUser(
  'user-uuid-123',
  'Appeal approved - account restored after review.'
);

if (result.success) {
  console.log(result.message); // "User reactivated successfully"
}
```

## User Interface

### Report Actions Component

**File**: `components/ReportActions.tsx`

#### UI Sections:

**1. Report Status** (Existing)
- Mark as In Review
- Resolve Report
- Dismiss Report
- Add admin notes

**2. User Actions** (New)
- Send Warning button
- Suspend Account button
- Only shown if reportedUserId exists

#### Warning Modal

```
┌────────────────────────────────────┐
│  Send Warning to [User Name]       │
│                                     │
│  ┌──────────────────────────────┐ │
│  │ Custom warning message...    │ │
│  │                              │ │
│  │                              │ │
│  └──────────────────────────────┘ │
│                                     │
│  [Cancel]       [Send Warning]     │
└────────────────────────────────────┘
```

**Features**:
- Textarea for custom message
- Cancel and confirm buttons
- Loading state during action
- Success/error message display
- Auto-refresh after success

#### Suspension Modal

```
┌────────────────────────────────────┐
│  Suspend Account: [User Name]      │
│                                     │
│  ⚠️ WARNING: This will immediately │
│  suspend the user's account.       │
│                                     │
│  ┌──────────────────────────────┐ │
│  │ Reason for suspension...     │ │
│  │                              │ │
│  └──────────────────────────────┘ │
│                                     │
│  [Cancel]    [Confirm Suspension]  │
└────────────────────────────────────┘
```

**Features**:
- Warning message about immediate effect
- Reason textarea (required)
- Confirmation required
- Loading state
- Auto-refresh after success

### Account Suspended Page

**File**: `app/account-suspended/page.tsx`

**Purpose**: Page shown to suspended users

**Features**:
- 🚫 Large warning icon
- Clear "Account Suspended" message
- Explanation of suspension status
- Instructions to check notifications for reason
- Contact support email link
- Sign out button
- Shows user's email for reference

**Access**:
- No authentication required
- Redirected here by `requireAuth()` middleware
- If user is actually active, redirects to their dashboard

**User Flow**:
```
Suspended User Tries to Login
         ↓
requireAuth() checks is_active
         ↓
is_active = false detected
         ↓
Redirect to /account-suspended
         ↓
User sees suspension message
         ↓
User can sign out or contact support
```

## Authentication Middleware

### File: `lib/auth.ts`

#### Modified `requireAuth()` Function

```typescript
export async function requireAuth() {
  const user = await getCurrentUser();
  
  if (!user) {
    redirect('/login');
  }
  
  // NEW: Check if account is suspended
  if (!user.is_active) {
    redirect('/account-suspended');
  }
  
  return user;
}
```

**Effect**:
- All protected pages automatically check suspension status
- Suspended users cannot access any authenticated pages
- Immediate redirect to suspension page
- Works across entire app (server-side)

## Admin Workflow

### Handling a Report

**Step 1: Review Report**
1. Navigate to Admin → Reports
2. Click on pending report
3. Review details:
   - Reporter information
   - Reported user information
   - Reason for report
   - Evidence/description

**Step 2: Take Initial Action**

**Option A: Send Warning** (For first-time or minor violations)
1. Click "Send Warning" button
2. Write custom warning message:
   - Be specific about the violation
   - Reference platform rules
   - Explain consequences of repeat violations
3. Click "Send Warning"
4. User receives notification immediately

**Option B: Suspend Account** (For serious or repeat violations)
1. Click "Suspend Account" button
2. Enter detailed suspension reason:
   - Specific violations committed
   - Reference to previous warnings (if any)
   - Duration (if temporary) or conditions for appeal
3. Confirm suspension
4. User account immediately suspended

**Step 3: Update Report Status**
1. Add admin notes documenting action taken
2. Mark report as "Resolved"
3. Report closed

### When to Warn vs. Suspend

**Send Warning When**:
- ✅ First-time violation
- ✅ Minor rule breach
- ✅ Unclear intent (possible misunderstanding)
- ✅ User has good history otherwise
- ✅ Violation can be corrected

**Example**: User posts slightly off-topic content, uses inappropriate language in one message, minor scheduling disagreement.

**Suspend Account When**:
- 🚫 Repeated violations after warnings
- 🚫 Serious rule violations (harassment, fraud, impersonation)
- 🚫 Safety concerns
- 🚫 Terms of service violations
- 🚫 Scam or spam activity

**Example**: User harasses multiple students, attempts payment fraud, impersonates tutor credentials, posts malicious content.

### Handling Appeals

**If Suspended User Contacts Support**:

1. **Review Case**:
   - Check suspension reason in admin notes
   - Review user's report history
   - Check any previous warnings sent
   - Assess severity of original violation

2. **Decide on Appeal**:
   - **Approve**: User showed understanding, violation was minor, or error was made
   - **Deny**: Serious violation, repeat offender, or insufficient remorse

3. **If Approved**:
   - Use database query or future UI to reactivate:
   ```typescript
   await reactivateUser(
     userId,
     'Appeal approved - user demonstrated understanding of rules and committed to following guidelines.'
   );
   ```
   - Send email explaining reinstatement terms
   - Monitor user closely for repeat violations

4. **If Denied**:
   - Explain decision to user
   - Reference specific policy violations
   - Inform of permanent ban if applicable

## Security Features

### Role-Based Access Control

**Admin Verification**:
```typescript
// Every admin action starts with this check
const currentUser = await getCurrentUser();
if (currentUser?.role !== 'admin') {
  return {
    success: false,
    error: 'Unauthorized: Admin access required'
  };
}
```

### Action Logging

All admin actions logged with:
- Admin user ID
- Target user ID
- Action type (warning/suspension/reactivation)
- Timestamp
- Reason/message
- Related report ID (if applicable)

### Data Integrity

**Soft Delete Approach**:
- User data never deleted
- Only `is_active` flag changed
- Preserves:
  - User profile
  - Booking history
  - Payment records
  - Messages
  - Progress data
- Enables:
  - Account recovery
  - Data analysis
  - Legal compliance
  - Audit trails

## Testing Guide

### Test 1: Warning System

**Setup**:
1. Create test student account
2. Create test report against that student
3. Login as admin

**Steps**:
1. Go to Admin → Reports → [Test Report]
2. Click "Send Warning"
3. Enter message: "Test warning - please follow guidelines"
4. Click "Send Warning"
5. Switch to student account
6. Check notifications/inbox

**Expected Result**:
- ✅ Success message shown to admin
- ✅ Report page refreshed
- ✅ Student sees notification with warning icon
- ✅ Notification title: "⚠️ Warning from Administration"
- ✅ Message contains custom text
- ✅ Student can still access platform

### Test 2: Account Suspension

**Setup**:
1. Use same test student account
2. Ensure you can login as student
3. Login as admin

**Steps**:
1. Go to Admin → Reports → [Test Report]
2. Click "Suspend Account"
3. Enter reason: "Test suspension - multiple policy violations"
4. Confirm suspension
5. Note the success message
6. Logout from admin
7. Try to login as student account
8. If already logged in, refresh any page

**Expected Result**:
- ✅ Admin sees "User suspended successfully"
- ✅ Student account is_active = false in database
- ✅ Student redirected to /account-suspended page
- ✅ Suspension page shows warning icon
- ✅ Page displays "Account Suspended" message
- ✅ Support contact information shown
- ✅ Sign out button works
- ✅ Student cannot access any protected pages

### Test 3: Account Reactivation

**Setup**:
1. Use suspended test account from Test 2
2. Login as admin

**Steps**:
1. Run reactivation via database or future UI:
```sql
-- Direct SQL method for testing
UPDATE profiles 
SET is_active = true 
WHERE email = 'teststudent@example.com';

-- Insert reactivation notification
INSERT INTO notifications (user_id, type, title, message)
VALUES (
  '[user-uuid]',
  'info',
  '✅ Account Reactivated',
  'Your account has been reactivated. Appeal approved - test reactivation.'
);
```
2. Logout from admin
3. Login as student account

**Expected Result**:
- ✅ Student can login successfully
- ✅ Redirected to student home page (not suspension page)
- ✅ Student sees reactivation notification
- ✅ Full platform access restored
- ✅ All previous data intact

## Troubleshooting

### Issue: "Unauthorized: Admin access required"

**Cause**: User attempting action is not admin
**Solution**:
1. Check user's role in database: `SELECT role FROM profiles WHERE id = '[user-id]'`
2. Update to admin if needed: `UPDATE profiles SET role = 'admin' WHERE id = '[user-id]'`

### Issue: "User not found"

**Cause**: Invalid user ID passed to action
**Solution**:
1. Verify user exists in profiles table
2. Check reportedUserId prop is correctly passed
3. Ensure report has against_user_id populated

### Issue: Suspended user still accessing platform

**Cause**: Caching or session not refreshed
**Solution**:
1. Check is_active in database
2. Have user fully logout and login again
3. Clear browser cache
4. Verify `requireAuth()` is called on protected pages

### Issue: Modal not showing

**Cause**: reportedUserId prop not passed
**Solution**:
1. Check report detail page passes props:
```tsx
<ReportActions 
  reportId={report.id} 
  reportedUserId={report.against_user_id}
  reportedUserName={report.reported_user?.full_name}
/>
```

### Issue: Notifications not appearing

**Cause**: Notification query filters or RLS policies
**Solution**:
1. Check notifications table has entry
2. Verify user_id matches
3. Check RLS policies allow user to read own notifications
4. Test query: `SELECT * FROM notifications WHERE user_id = '[user-id]' ORDER BY created_at DESC`

## Future Enhancements

### Planned Features:

1. **Admin Users Management Page**
   - List all users with status
   - Filter by active/suspended
   - Quick actions panel
   - User details view

2. **Reactivation UI**
   - Search suspended users
   - One-click reactivation
   - Appeal review system
   - Reactivation history

3. **Warning Levels**
   - Track warning count per user
   - Automatic escalation (3 warnings → suspension)
   - Warning expiration system

4. **Suspension Templates**
   - Pre-written reason templates
   - Common violation categories
   - Consistent messaging

5. **Temporary Suspensions**
   - Set suspension duration
   - Automatic reactivation after period
   - Countdown timer for user

6. **Appeal System**
   - In-app appeal submission
   - Admin review queue
   - Appeal history tracking

7. **Activity Log**
   - Complete admin action history
   - User action timeline
   - Export for reporting

## API Reference

### AdminActionResult Interface

```typescript
interface AdminActionResult {
  success: boolean;
  message?: string;
  error?: string;
}
```

**Usage in Components**:
```typescript
const result = await sendWarningToUser(userId, message);

if (result.success) {
  setMessage(result.message); // Show success
  router.refresh(); // Refresh data
} else {
  setMessage(result.error || 'An error occurred'); // Show error
}
```

## Database Queries

### Check User Status
```sql
SELECT 
  id, 
  email, 
  full_name, 
  role, 
  is_active,
  created_at
FROM profiles
WHERE email = 'user@example.com';
```

### Find Suspended Users
```sql
SELECT 
  id, 
  email, 
  full_name, 
  role, 
  created_at
FROM profiles
WHERE is_active = false
ORDER BY created_at DESC;
```

### Get User's Warnings
```sql
SELECT 
  id,
  title,
  message,
  created_at,
  read
FROM notifications
WHERE user_id = '[user-uuid]'
  AND type = 'warning'
ORDER BY created_at DESC;
```

### Get Reports Against User
```sql
SELECT 
  r.id,
  r.reason,
  r.description,
  r.status,
  r.created_at,
  p.full_name as reporter_name
FROM reports r
JOIN profiles p ON r.reporter_id = p.id
WHERE r.against_user_id = '[user-uuid]'
ORDER BY r.created_at DESC;
```

## Contact & Support

For questions about the admin moderation system:
- Check this documentation first
- Review code comments in `lib/actions/admin.ts`
- Test in development environment before production use

---

**Last Updated**: January 2025  
**System Version**: 1.0  
**Status**: ✅ Production Ready
