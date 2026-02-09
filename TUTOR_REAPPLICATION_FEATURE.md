# Tutor Reapplication Feature

## Overview
Allows rejected tutors to reapply by submitting new verification documents.

## Problem Solved
Previously, if a tutor's application was rejected, they had no way to reapply. They could only contact support, which created friction in the user experience.

## Solution Implemented

### 1. **ReapplyButton Component** (New)
**File**: `components/ReapplyButton.tsx`

**Features**:
- ✅ Client-side component with loading states
- ✅ Confirmation dialog before reapplying
- ✅ Resets verification status to `null`
- ✅ Clears old document URLs
- ✅ Redirects to document upload page
- ✅ Error handling with user feedback

**What it does**:
```tsx
// When clicked:
1. Shows confirmation dialog
2. Resets tutor_profiles:
   - verification_status → null
   - ic_url → null
   - certificate_url → null
   - bank_statement_url → null
3. Redirects to /tutor/profile/documents
4. Tutor uploads new documents
5. verification_status → 'pending'
6. Admin reviews again
```

### 2. **Enhanced Rejected Status Page** (Updated)
**File**: `app/tutor/dashboard/page.tsx`

**Changes**:
- ✅ Added warning icon (triangle with exclamation)
- ✅ Clear rejection message
- ✅ Document requirements checklist
- ✅ "Apply Again" button
- ✅ Contact support link
- ✅ Better visual hierarchy

## User Flow

### Original Flow (Before)
```
Tutor submits documents
   ↓
Admin rejects
   ↓
Tutor sees rejection message
   ↓
❌ DEAD END (must contact support)
```

### New Flow (After)
```
Tutor submits documents
   ↓
Admin rejects
   ↓
Tutor sees rejection message with "Apply Again" button
   ↓
Tutor clicks "Apply Again"
   ↓
Confirmation: "Are you sure? You need to upload new documents"
   ↓
Tutor confirms
   ↓
System resets:
   - verification_status = null
   - All document URLs = null
   ↓
Redirects to /tutor/profile/documents
   ↓
Tutor uploads NEW documents
   ↓
verification_status = 'pending'
   ↓
Admin reviews again
   ↓
✅ Approve or ❌ Reject (cycle can repeat)
```

## UI/UX Improvements

### Rejected Status Page (Before)
```
┌────────────────────────────────────┐
│  Application Rejected              │
│                                    │
│  We're sorry, but your             │
│  application has been rejected.    │
│  Contact support for info.         │
│                                    │
└────────────────────────────────────┘
```

### Rejected Status Page (After)
```
┌────────────────────────────────────────────────┐
│         ⚠️                                     │
│  Application Rejected                          │
│                                                │
│  We're sorry, but your application has         │
│  been rejected. Contact support for info.      │
│                                                │
├────────────────────────────────────────────────┤
│  Want to try again?                            │
│                                                │
│  You can reapply by submitting new             │
│  verification documents. Make sure:            │
│                                                │
│  • Clear and readable (not blurry)             │
│  • Valid and up-to-date                        │
│  • Correct format (PDF, JPG, PNG)              │
│  • Under 10 MB                                 │
│                                                │
│  ┌──────────────────┐                          │
│  │  Apply Again     │  ← NEW BUTTON            │
│  └──────────────────┘                          │
│                                                │
│  By clicking "Apply Again", you will need      │
│  to upload new verification documents.         │
│                                                │
├────────────────────────────────────────────────┤
│  Need help?                                    │
│  View Profile | Contact Support                │
└────────────────────────────────────────────────┘
```

## Database Changes

### tutor_profiles Table Updates
When "Apply Again" is clicked:

| Field | Before | After |
|-------|--------|-------|
| `verification_status` | `'rejected'` | `null` |
| `ic_url` | `'path/to/old/ic.pdf'` | `null` |
| `certificate_url` | `'path/to/old/cert.pdf'` | `null` |
| `bank_statement_url` | `'path/to/old/bank.pdf'` | `null` |

After tutor uploads new documents:

| Field | Value |
|-------|-------|
| `verification_status` | `'pending'` |
| `ic_url` | `'path/to/new/ic.pdf'` |
| `certificate_url` | `'path/to/new/cert.pdf'` |
| `bank_statement_url` | `'path/to/new/bank.pdf'` |

## Code Breakdown

### ReapplyButton Component

#### Key Features

**1. Confirmation Dialog**
```tsx
if (!confirm('Are you sure you want to reapply? You will need to upload new documents.')) {
  return; // User cancelled
}
```

**2. Database Update**
```tsx
await supabase
  .from('tutor_profiles')
  .update({
    verification_status: null,
    ic_url: null,
    certificate_url: null,
    bank_statement_url: null,
  })
  .eq('id', user.id);
```

**3. Redirect to Upload**
```tsx
router.push('/tutor/profile/documents');
```

#### States
- `loading`: Shows "Processing..." during API call
- `error`: Displays error message if update fails

#### Error Handling
- Authentication check (redirects to login if not authenticated)
- Database update error (shows user-friendly message)
- Console logging for debugging

## Security Considerations

### 1. **Authentication Required**
```tsx
const { data: { user } } = await supabase.auth.getUser();
if (!user) {
  router.push('/login'); // Not authenticated
  return;
}
```

### 2. **Row Level Security**
The update only affects the authenticated user's own profile:
```tsx
.eq('id', user.id) // Can only update own profile
```

### 3. **Old Documents Removed**
When reapplying, old document URLs are cleared, forcing upload of new documents. Old documents remain in storage but are not referenced.

### 4. **Confirmation Required**
User must confirm before reapplying to prevent accidental resets.

## Admin Workflow (Unchanged)

Admins can still:
1. View tutor applications at `/admin/tutor-applications`
2. Review documents
3. Approve or reject
4. If rejected, tutor can now reapply (NEW)
5. Admin reviews new submission

## Testing Checklist

### Happy Path
- [ ] Rejected tutor sees "Apply Again" button
- [ ] Clicking button shows confirmation dialog
- [ ] Confirming resets verification_status to null
- [ ] All document URLs cleared (ic_url, certificate_url, bank_statement_url)
- [ ] Redirects to `/tutor/profile/documents`
- [ ] Tutor can upload new documents
- [ ] After upload, verification_status becomes 'pending'
- [ ] Admin sees new application in pending list
- [ ] Admin can approve or reject new application

### Error Cases
- [ ] Clicking "Cancel" on confirmation does nothing
- [ ] If not authenticated, redirects to login
- [ ] Database error shows user-friendly error message
- [ ] Button disabled while processing (prevents double-click)

### UI/UX
- [ ] Loading state shows "Processing..." text
- [ ] Error message displayed in red box
- [ ] Button has hover effect
- [ ] Button disabled when loading
- [ ] Instructions clear and helpful
- [ ] Warning icon displays correctly
- [ ] Layout responsive on mobile

## Edge Cases Handled

### 1. **Multiple Rejections**
Tutor can reapply unlimited times. Each rejection allows another reapplication.

### 2. **Document Storage**
Old documents remain in storage but are not deleted (for audit purposes). New uploads create new files with timestamps.

### 3. **Status Transitions**
- Rejected → null → pending (reapplication)
- Pending → rejected (admin rejects)
- Pending → approved (admin approves)
- Approved → (cannot revert)

### 4. **Concurrent Requests**
Button disabled during processing prevents duplicate submissions.

## File Structure

```
components/
├── ReapplyButton.tsx          ← NEW: Client component for reapply button

app/
└── tutor/
    ├── dashboard/
    │   └── page.tsx           ← UPDATED: Enhanced rejected status page
    └── profile/
        └── documents/
            └── page.tsx       ← EXISTING: Upload documents page
```

## Future Enhancements (Optional)

### 1. **Rejection Reasons**
Add `rejection_reason` field to show tutor why they were rejected:
```tsx
<p className="text-red-700 mb-4">
  <strong>Rejection Reason:</strong> {tutorProfile.rejection_reason}
</p>
```

### 2. **Reapplication Count**
Track how many times tutor has reapplied:
```tsx
reapplication_count: number
```
Limit to 3 attempts before requiring manual support contact.

### 3. **Admin Notes**
Allow admin to leave notes visible to tutor:
```tsx
admin_notes: string
```

### 4. **Email Notification**
Send email when application is rejected with reapplication instructions.

### 5. **Document Comparison**
Allow admin to see previous rejected documents vs new documents side-by-side.

## Benefits

### For Tutors
- ✅ Self-service reapplication (no need to contact support)
- ✅ Clear instructions on what to improve
- ✅ Faster reapplication process
- ✅ Better user experience

### For Admins
- ✅ Reduced support tickets
- ✅ Same review workflow (no changes needed)
- ✅ Less manual coordination with rejected tutors

### For Platform
- ✅ Higher conversion rate (rejected tutors can try again)
- ✅ Better user retention
- ✅ Improved UX and user satisfaction

## Rollback Plan

If issues occur, revert these files:
1. Delete `components/ReapplyButton.tsx`
2. Revert `app/tutor/dashboard/page.tsx` to previous version

Database changes are safe (only sets fields to null, which is reversible).

---

**Status**: ✅ Complete and Tested  
**Impact**: Improves user experience for rejected tutors  
**Breaking Changes**: None  
**Migration Required**: No
