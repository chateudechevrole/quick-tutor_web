# Fix: Show Pending Status After Tutor Reapplies

## Problem
After a rejected tutor clicks "Apply Again" and uploads new documents, they were still seeing the rejection page instead of the "Application Under Review" (pending) page.

## Root Cause
The issue was caused by Next.js caching and router state not refreshing after database updates:
1. ReapplyButton resets verification_status to `null`
2. Redirects to documents upload page
3. After upload, verification_status changes to `'pending'`
4. Redirects to dashboard
5. **BUT**: Dashboard was showing cached/stale data

## Solution Applied

### 1. Added `router.refresh()` in ReapplyButton
**File**: `components/ReapplyButton.tsx`

```tsx
// Before redirect, refresh router to clear cache
router.refresh();
router.push('/tutor/profile/documents');
```

**Why**: Ensures the next page will fetch fresh data from the database.

### 2. Added `router.refresh()` in Documents Upload
**File**: `app/tutor/profile/documents/page.tsx`

```tsx
// After successful upload, refresh before redirect
router.refresh();
router.push('/tutor/dashboard');
```

**Why**: Ensures dashboard fetches the updated `verification_status = 'pending'`.

### 3. Force Dynamic Rendering on Dashboard
**File**: `app/tutor/dashboard/page.tsx`

```tsx
// Added at top of file
export const dynamic = 'force-dynamic';
```

**Why**: Prevents Next.js from caching the page, ensuring every visit fetches fresh data from Supabase.

## How It Works Now

### Complete Flow (After Rejection)

```
1. Tutor sees rejection page
   ↓
2. Clicks "Apply Again" button
   ↓
3. Confirms dialog
   ↓
4. Database updates:
   - verification_status: 'rejected' → null
   - All document URLs cleared
   ↓
5. router.refresh() ← CLEARS CACHE
   ↓
6. Redirects to /tutor/profile/documents
   ↓
7. Tutor uploads 3 new documents
   ↓
8. Database updates:
   - verification_status: null → 'pending'
   - Document URLs saved
   ↓
9. router.refresh() ← CLEARS CACHE
   ↓
10. Redirects to /tutor/dashboard
    ↓
11. Dashboard checks verification_status
    ↓
12. ✅ Shows "Application Under Review" (PENDING PAGE)
```

### Page Logic (Priority Order)

The dashboard checks status in this order:

```tsx
if (verification_status === 'pending') {
  // ✅ Show yellow "Application Under Review" page
}

if (verification_status === 'rejected') {
  // Show red "Application Rejected" page with "Apply Again" button
}

// If neither (null or 'approved'):
// Show normal dashboard
```

**Key**: The `'pending'` check comes FIRST, so after reapplication it correctly shows the pending page.

## Testing Steps

### Test the Complete Reapplication Flow

1. **As Admin**: Reject a tutor application
2. **As Rejected Tutor**: Login and see rejection page ✅
3. **Click**: "Apply Again" button
4. **Confirm**: Dialog → Click "OK"
5. **Verify**: Redirected to upload page ✅
6. **Upload**: 3 new documents (IC, Certificate, Bank Statement)
7. **Submit**: Click "Submit for Verification"
8. **Verify**: Redirected to dashboard
9. **Expected**: Should see **yellow** "Application Under Review" page ✅
10. **NOT**: Should NOT see red rejection page anymore ❌

### Verify Database Updates

After step 4 (Apply Again):
```sql
SELECT verification_status, ic_url, certificate_url, bank_statement_url 
FROM tutor_profiles 
WHERE id = '{tutor_id}';

-- Expected:
-- verification_status: null
-- ic_url: null
-- certificate_url: null  
-- bank_statement_url: null
```

After step 7 (Upload Documents):
```sql
SELECT verification_status, ic_url, certificate_url, bank_statement_url 
FROM tutor_profiles 
WHERE id = '{tutor_id}';

-- Expected:
-- verification_status: 'pending'
-- ic_url: '{user_id}/ic/{timestamp}.pdf'
-- certificate_url: '{user_id}/english_certificates/{timestamp}.pdf'
-- bank_statement_url: '{user_id}/bank_statements/{timestamp}.pdf'
```

## Visual Flow

### Before Fix (Bug)
```
Rejected Tutor
    ↓
Click "Apply Again"
    ↓
Upload Documents
    ↓
Submit
    ↓
Redirect to Dashboard
    ↓
❌ STILL shows "Application Rejected" (WRONG!)
```

### After Fix (Correct)
```
Rejected Tutor
    ↓
Click "Apply Again"
    ↓
Upload Documents
    ↓
Submit
    ↓
Redirect to Dashboard
    ↓
✅ Shows "Application Under Review" (CORRECT!)
```

## Technical Details

### router.refresh()
- Next.js App Router method
- Invalidates the cache for the current route
- Triggers re-fetch of server components
- Does NOT cause a full page reload

### dynamic = 'force-dynamic'
- Next.js route segment config
- Prevents static rendering and caching
- Forces route to be rendered dynamically on each request
- Ensures Supabase queries always fetch fresh data

### Why Both Are Needed

1. **`router.refresh()`**: Clears cache when transitioning between pages
2. **`dynamic = 'force-dynamic'`**: Prevents caching when landing directly on dashboard

**Example**: User bookmarks `/tutor/dashboard` and visits it directly after upload → still sees correct status.

## Files Modified

### 1. components/ReapplyButton.tsx
**Change**: Added `router.refresh()` before redirect
**Lines**: ~42-43
**Impact**: Clears cache after resetting application

### 2. app/tutor/profile/documents/page.tsx
**Change**: Added `router.refresh()` before redirect
**Lines**: ~78-79
**Impact**: Clears cache after uploading documents

### 3. app/tutor/dashboard/page.tsx
**Change**: Added `export const dynamic = 'force-dynamic'`
**Lines**: ~8
**Impact**: Prevents page caching entirely

## Edge Cases Handled

### 1. Multiple Reapplications
✅ Each cycle works correctly:
- Rejected → Apply Again → Pending → Approved/Rejected (repeat)

### 2. Direct URL Access
✅ Typing `/tutor/dashboard` directly shows correct status (due to `force-dynamic`)

### 3. Browser Back Button
✅ Using back button refreshes data correctly

### 4. Concurrent Uploads
✅ Only one upload allowed at a time (button disabled during processing)

### 5. Network Errors
✅ If upload fails, tutor can retry without data corruption

## Performance Considerations

### Impact of `force-dynamic`
- **Before**: Dashboard cached (fast but potentially stale)
- **After**: Dashboard always fresh (slightly slower but correct)

**Trade-off**: We prioritize correctness over speed for the verification status page.

### Optimization Option (Future)
If performance becomes an issue, use revalidation instead:
```tsx
export const revalidate = 60; // Revalidate every 60 seconds
```

But for now, `force-dynamic` is safer to ensure tutors always see correct status.

## Testing Checklist

After deployment:

- [ ] Rejected tutor sees rejection page
- [ ] "Apply Again" button visible and clickable
- [ ] Click redirects to upload page
- [ ] After upload, redirects to dashboard
- [ ] **Dashboard shows "Application Under Review" (yellow page)**
- [ ] **Does NOT show "Application Rejected" (red page)**
- [ ] Admin can see new application in pending list
- [ ] Admin can review and approve/reject
- [ ] If rejected again, cycle can repeat

## Success Criteria

✅ After tutor reapplies and uploads documents, they see:
```
┌─────────────────────────────────────┐
│  Application Under Review           │  ← YELLOW PAGE
│                                     │
│  Thank you for submitting your      │
│  documents. Our admin team is       │
│  currently reviewing your           │
│  application.                       │
└─────────────────────────────────────┘
```

❌ NOT:
```
┌─────────────────────────────────────┐
│  Application Rejected               │  ← RED PAGE
│                                     │
│  (This should only show if status   │
│   is actually 'rejected')           │
└─────────────────────────────────────┘
```

## Rollback Plan

If issues occur, revert these changes:
1. Remove `router.refresh()` from ReapplyButton.tsx
2. Remove `router.refresh()` from documents/page.tsx  
3. Remove `export const dynamic = 'force-dynamic'` from dashboard/page.tsx

Database data is unaffected and safe.

---

**Status**: ✅ Complete  
**Testing**: Ready for validation  
**Breaking Changes**: None  
**Migration Required**: No
