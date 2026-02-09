# Visual Guide: Correct Page Flow After Reapplication

## What You Should See After Reapplying

### Step 1: Rejection Page (Starting Point)
```
┌────────────────────────────────────────────────┐
│  Dashboard  Messages  Bookings  Profile        │
└────────────────────────────────────────────────┘

┌────────────────────────────────────────────────┐
│              ⚠️                                │
│        Application Rejected                    │
│                                                │
│  We're sorry, but your application has         │
│  been rejected.                                │
│                                                │
├────────────────────────────────────────────────┤
│  Want to try again?                            │
│                                                │
│  Requirements:                                 │
│  • Clear and readable                          │
│  • Valid and up-to-date                        │
│  • Correct format                              │
│  • Under 10 MB                                 │
│                                                │
│  ┌──────────────┐                              │
│  │ Apply Again  │ ← CLICK THIS                 │
│  └──────────────┘                              │
└────────────────────────────────────────────────┘

🔴 RED PAGE
```

### Step 2: Confirmation Dialog
```
┌────────────────────────────────────────────────┐
│  ⚠️ Confirm                                    │
│                                                │
│  Are you sure you want to reapply? You will   │
│  need to upload new documents.                │
│                                                │
│  [Cancel]  [OK] ← CLICK OK                    │
└────────────────────────────────────────────────┘
```

### Step 3: Upload Documents Page
```
┌────────────────────────────────────────────────┐
│  Upload Verification Documents                 │
│                                                │
│  To verify your English tutor account,         │
│  please upload the following documents.        │
│                                                │
│  📄 IC / ID Card *                             │
│  [Choose File] example.pdf selected            │
│                                                │
│  📄 English Certificate *                      │
│  [Choose File] cert.jpg selected               │
│                                                │
│  📄 Bank Statement *                           │
│  [Choose File] bank.pdf selected               │
│                                                │
│  ┌─────────────────────────────┐               │
│  │ Submit for Verification     │ ← CLICK       │
│  └─────────────────────────────┘               │
└────────────────────────────────────────────────┘

⚪ NEUTRAL PAGE (UPLOAD)
```

### Step 4: ✅ CORRECT - Pending Review Page
```
┌────────────────────────────────────────────────┐
│  Dashboard  Messages  Bookings  Profile        │
└────────────────────────────────────────────────┘

┌────────────────────────────────────────────────┐
│                                                │
│        Application Under Review                │
│                                                │
│  Thank you for submitting your documents.      │
│  Our admin team is currently reviewing your    │
│  application. You will be able to access       │
│  your dashboard and start teaching once your   │
│  application is approved.                      │
│                                                │
│  View Profile                                  │
│                                                │
└────────────────────────────────────────────────┘

🟡 YELLOW PAGE ← YOU SHOULD SEE THIS!
```

### Step 4: ❌ WRONG - Still Showing Rejection (Bug Fixed)
```
┌────────────────────────────────────────────────┐
│  Dashboard  Messages  Bookings  Profile        │
└────────────────────────────────────────────────┘

┌────────────────────────────────────────────────┐
│              ⚠️                                │
│        Application Rejected                    │
│                                                │
│  We're sorry, but your application has         │
│  been rejected.                                │
│  ...                                           │
└────────────────────────────────────────────────┘

🔴 RED PAGE ← YOU SHOULD NOT SEE THIS!
                (This was the bug - now fixed)
```

## Color Coding by Status

### Status: null (Not Submitted)
```
Redirected to /tutor/profile/documents
(Upload page)
```

### Status: 'pending' (Under Review)
```
┌────────────────────────────────┐
│  🟡 YELLOW PAGE                │
│  "Application Under Review"    │
└────────────────────────────────┘
Background: bg-yellow-50
Border: border-yellow-200
Text: text-yellow-800/700
```

### Status: 'rejected' (Rejected)
```
┌────────────────────────────────┐
│  🔴 RED PAGE                   │
│  "Application Rejected"        │
│  + "Apply Again" button        │
└────────────────────────────────┘
Background: bg-red-50
Border: border-red-200
Text: text-red-800/700
```

### Status: 'approved' (Approved)
```
┌────────────────────────────────┐
│  🟢 NORMAL DASHBOARD           │
│  Full tutor features available │
└────────────────────────────────┘
Can accept bookings, go online, etc.
```

## Timeline of Status Changes

```
Initial Application
    ↓
verification_status = 'pending'
🟡 YELLOW: "Application Under Review"
    ↓
Admin Reviews
    ↓
Admin REJECTS
    ↓
verification_status = 'rejected'
🔴 RED: "Application Rejected"
    ↓
Tutor Clicks "Apply Again"
    ↓
verification_status = null
(No page - redirects immediately)
    ↓
Tutor Uploads Documents
    ↓
verification_status = 'pending'
🟡 YELLOW: "Application Under Review" ← BACK TO PENDING!
    ↓
Admin Reviews Again
    ↓
Admin APPROVES
    ↓
verification_status = 'approved'
🟢 GREEN: Normal Dashboard
```

## Database State at Each Step

### After "Apply Again" Click
```sql
tutor_profiles:
{
  verification_status: null,        ← RESET
  ic_url: null,                    ← CLEARED
  certificate_url: null,           ← CLEARED
  bank_statement_url: null         ← CLEARED
}
```

### After Document Upload
```sql
tutor_profiles:
{
  verification_status: 'pending',           ← SET TO PENDING
  ic_url: '{user_id}/ic/1705...pdf',       ← NEW FILE
  certificate_url: '{user_id}/...jpg',     ← NEW FILE
  bank_statement_url: '{user_id}/...pdf'   ← NEW FILE
}
```

### Dashboard Logic
```tsx
if (verification_status === 'pending') {
  return <YellowPendingPage />;  // ← Shows this after reapplication
}

if (verification_status === 'rejected') {
  return <RedRejectedPage />;    // ← Only shows when actually rejected
}

// If approved or null:
return <NormalDashboard />;
```

## What Changed in the Fix

### Before Fix
```
Upload Documents
    ↓
verification_status changes to 'pending' in DB
    ↓
Redirect to /tutor/dashboard
    ↓
❌ Dashboard uses CACHED data (still shows 'rejected')
    ↓
❌ Shows RED rejection page (WRONG!)
```

### After Fix
```
Upload Documents
    ↓
verification_status changes to 'pending' in DB
    ↓
router.refresh() ← CLEARS CACHE
    ↓
Redirect to /tutor/dashboard
    ↓
✅ Dashboard fetches FRESH data (sees 'pending')
    ↓
✅ Shows YELLOW pending page (CORRECT!)
```

## Testing Checklist Visual

### ✅ Correct Behavior
```
Step 1: 🔴 Rejection Page (with "Apply Again")
Step 2: ⚪ Upload Page (3 documents)
Step 3: 🟡 Pending Page (Under Review)
```

### ❌ Bug Behavior (Fixed)
```
Step 1: 🔴 Rejection Page (with "Apply Again")
Step 2: ⚪ Upload Page (3 documents)
Step 3: 🔴 STILL Rejection Page (BUG!)
```

## Quick Test Command

```bash
# Your dev server is running at http://localhost:3000

# Test as rejected tutor:
1. Login as rejected tutor
2. Click "Apply Again"
3. Upload 3 documents
4. Check page color:
   - ✅ YELLOW = Working correctly
   - ❌ RED = Still has bug
```

## Browser Console Verification

After upload, check console:
```javascript
// Should see:
"Uploading documents..."
"Document uploaded successfully"
"Redirecting to dashboard..."
// Then dashboard should show yellow pending page
```

If you still see red page, check:
```javascript
// In dashboard, open React DevTools
// Check tutorProfile.verification_status
// Should be: 'pending'
// If it shows: 'rejected' → cache issue
```

---

## Summary

**Expected After Reapplication**:
1. Click "Apply Again" → Upload Page
2. Upload Documents → **YELLOW Pending Page** ✅
3. Admin Reviews → Approve/Reject
4. If Rejected → Cycle can repeat

**Key Fix**: Added `router.refresh()` and `force-dynamic` to ensure fresh data is always fetched.

**Result**: Tutors now correctly see the pending review page after reapplying! 🎉
