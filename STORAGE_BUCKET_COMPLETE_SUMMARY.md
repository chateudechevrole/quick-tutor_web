# Storage Bucket Fix - Complete Summary

## Problem Solved
**Error**: `{"statusCode":"404","error":"Bucket not found","message":"Bucket not found"}`

**Impact**: 
- Tutors couldn't upload verification documents (IC, certificates, bank statements)
- Admins couldn't view uploaded documents to verify tutor applications
- **Entire tutor verification workflow was blocked** 🔴

## Root Cause
The `tutor_documents` storage bucket was never created in Supabase, even though the code was written to use it.

## Solution Provided

### 3 Documentation Files Created

1. **STORAGE_BUCKET_QUICK_FIX.md** - Quick 2-minute fix guide
2. **STORAGE_BUCKET_FIX.md** - Complete detailed documentation
3. **supabase/storage-bucket-setup.sql** - Ready-to-run SQL script

### What You Need to Do

#### Fastest Method (2 minutes):
1. Open Supabase Dashboard → SQL Editor
2. Copy contents of `supabase/storage-bucket-setup.sql`
3. Paste and run
4. Done! ✅

#### The SQL Script Creates:
- ✅ `tutor_documents` bucket (private, 10 MB limit)
- ✅ 5 security policies for proper access control
- ✅ Folder structure: `{user_id}/ic/`, `{user_id}/english_certificates/`, `{user_id}/bank_statements/`

## How It Works After Fix

### Tutor Workflow
```
1. Tutor signs up and completes profile
   ↓
2. Goes to /tutor/profile/documents
   ↓
3. Uploads 3 documents:
   - IC / ID Card
   - English Certificate (MUET, IELTS, etc.)
   - Bank Statement (header only)
   ↓
4. Files stored in tutor_documents/{user_id}/
   ↓
5. verification_status → 'pending'
   ↓
6. Admin reviews and approves
```

### Admin Workflow
```
1. Admin logs in
   ↓
2. Goes to /admin/tutor-applications
   ↓
3. Sees list of pending tutors
   ↓
4. Clicks on tutor to view details
   ↓
5. Clicks "View Document" links (3 documents)
   ↓
6. Reviews documents
   ↓
7. Approves or rejects application
```

## Security Features

### Bucket Configuration
- **Type**: Private (not public)
- **Size Limit**: 10 MB per file
- **Allowed Types**: PDF, JPG, PNG only
- **Access Control**: Row Level Security policies

### Policies Created

| Policy | Who | Action | Rule |
|--------|-----|--------|------|
| 1. Upload | Tutors | INSERT | Only to own folder |
| 2. View Own | Tutors | SELECT | Only own documents |
| 3. View All | Admins | SELECT | All documents |
| 4. Update | Tutors | UPDATE | Only own documents |
| 5. Delete | Tutors | DELETE | Only own documents |

### Folder Isolation
Each tutor can ONLY access files in their own folder:
```
tutor_documents/
├── user-abc-123/  ← Tutor A can only see this
├── user-def-456/  ← Tutor B can only see this
└── user-ghi-789/  ← Tutor C can only see this
```

Admins can see ALL folders for verification purposes.

## Files Affected

### Code Files (No Changes Needed)
These files already have the correct code:
- ✅ `app/tutor/profile/documents/page.tsx` - Upload functionality
- ✅ `app/admin/(protected)/tutor-applications/[tutorId]/page.tsx` - View functionality

**No code changes required!** Just create the bucket.

### Documentation Files (Created)
- `STORAGE_BUCKET_QUICK_FIX.md` - Quick reference
- `STORAGE_BUCKET_FIX.md` - Complete guide
- `supabase/storage-bucket-setup.sql` - SQL script
- `SUPABASE_SETUP.md` - Updated with storage section

## Testing Checklist

After running the SQL script:

### Verify Creation
- [ ] Bucket `tutor_documents` exists in Storage
- [ ] Bucket is set to **PRIVATE** (not public)
- [ ] 5 policies show in Policies tab
- [ ] All 5 policies are **enabled** (toggle on)

### Test Tutor Upload
- [ ] Login as tutor
- [ ] Go to `/tutor/profile/documents`
- [ ] Upload 3 documents (IC, Certificate, Bank Statement)
- [ ] No "Bucket not found" error
- [ ] Success message appears
- [ ] Files appear in Supabase Storage under `tutor_documents/{user_id}/`
- [ ] `tutor_profiles` table updated with file paths
- [ ] `verification_status` changed to `'pending'`

### Test Admin View
- [ ] Login as admin
- [ ] Go to `/admin/tutor-applications`
- [ ] See pending tutor in list
- [ ] Click on tutor name
- [ ] See 3 "View Document" links
- [ ] Click each link → document opens in new tab
- [ ] No "Bucket not found" error
- [ ] No "403 Forbidden" error

## Expected Results

### Before Fix
```
Tutor uploads → ❌ 404 Bucket not found
Admin views → ❌ 404 Bucket not found
Workflow → ❌ Completely broken
```

### After Fix
```
Tutor uploads → ✅ Files stored successfully
Admin views → ✅ Documents visible
Workflow → ✅ Fully functional
```

## Troubleshooting

### Still Getting "Bucket not found"
1. Refresh page (Cmd/Ctrl + R)
2. Check bucket name is exactly `tutor_documents`
3. Run verify query:
   ```sql
   SELECT * FROM storage.buckets WHERE id = 'tutor_documents';
   ```

### "Row-level security policy violation"
1. Check all 5 policies are enabled (toggle switches)
2. Verify user is authenticated (logged in)
3. Re-run SQL script sections 2 and 3

### Admin Can't See Documents
1. Check admin's role:
   ```sql
   SELECT role FROM profiles WHERE id = '{admin_user_id}';
   ```
2. Should be `'admin'` not `'tutor'` or `'student'`

### Tutor Can't Upload
1. Check file size < 10 MB
2. Check file type (PDF, JPG, PNG only)
3. Check tutor is logged in
4. Check upload policy includes all 3 folders

## Additional Resources

### Supabase Documentation
- Storage Buckets: https://supabase.com/docs/guides/storage
- Storage Policies: https://supabase.com/docs/guides/storage/security/access-control

### Project Files
- Upload Page: `app/tutor/profile/documents/page.tsx`
- Admin View: `app/admin/(protected)/tutor-applications/[tutorId]/page.tsx`
- SQL Script: `supabase/storage-bucket-setup.sql`

## Next Steps

1. **Run SQL script** in Supabase SQL Editor (2 minutes)
2. **Test tutor upload** (2 minutes)
3. **Test admin view** (1 minute)
4. **Mark as complete** ✅

Total time: ~5 minutes

---

## Summary

**Problem**: Missing storage bucket  
**Solution**: Run SQL script to create bucket and policies  
**Time**: 2-5 minutes  
**Difficulty**: Easy  
**Priority**: 🔴 CRITICAL  
**Status**: 📋 Ready to fix  
**Impact**: Unblocks entire tutor verification system

**All documentation and SQL scripts are ready to use!** 🚀
