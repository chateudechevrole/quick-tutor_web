# QUICK FIX: Storage Bucket Not Found Error

## Error You're Seeing
```json
{"statusCode":"404","error":"Bucket not found","message":"Bucket not found"}
```

## What It Means
The `tutor_documents` storage bucket doesn't exist in your Supabase project.

## Quick Fix (2 minutes)

### Option 1: Run SQL Script (Fastest)

1. Open Supabase Dashboard: https://supabase.com/dashboard/project/tcobmkiexginhdgukyrw
2. Click **SQL Editor** (left sidebar)
3. Click **"New query"**
4. Copy the entire contents of `supabase/storage-bucket-setup.sql`
5. Paste into SQL Editor
6. Click **"Run"** (or press Cmd/Ctrl + Enter)
7. Check results - should see "Success" messages

**Done!** ✅

### Option 2: Create Manually (5 minutes)

1. Go to **Storage** in Supabase Dashboard
2. Click **"New bucket"**
3. Fill in:
   - **Bucket name**: `tutor_documents`
   - **Public bucket**: ❌ **UNCHECK THIS!**
   - **File size limit**: `10485760` (10 MB)
   - **Allowed MIME types**: `image/jpeg,image/png,application/pdf`
4. Click **"Create bucket"**
5. Click on the new bucket → **"Policies"** tab
6. Create 5 policies (copy SQL from `supabase/storage-bucket-setup.sql`)

## Verify It Works

### Test Tutor Upload
1. Login as a tutor (or create tutor account)
2. Go to: http://localhost:3000/tutor/profile/documents
3. Upload 3 documents (IC, Certificate, Bank Statement)
4. Click "Submit for Verification"
5. Should see success message (no "Bucket not found" error)

### Test Admin View
1. Login as admin
2. Go to: http://localhost:3000/admin/tutor-applications
3. Click on a pending tutor
4. Click "View Document" links
5. Documents should open in new tab

## What Gets Created

### Bucket
- **Name**: `tutor_documents`
- **Type**: Private (not publicly accessible)
- **Size limit**: 10 MB per file
- **Allowed types**: JPG, PNG, PDF only

### Folder Structure
```
tutor_documents/
├── {user_id_1}/
│   ├── ic/
│   │   └── 1705132800000.pdf
│   ├── english_certificates/
│   │   └── 1705132801000.jpg
│   └── bank_statements/
│       └── 1705132802000.pdf
├── {user_id_2}/
│   ├── ic/
│   ├── english_certificates/
│   └── bank_statements/
...
```

### Security Policies (5 total)
1. ✅ Tutors can upload to their own folder
2. ✅ Tutors can view their own documents
3. ✅ Admins can view all documents
4. ✅ Tutors can update their own documents
5. ✅ Tutors can delete their own documents

## Common Issues After Setup

### Still Getting "Bucket not found"
- **Solution**: Refresh the page (Cmd/Ctrl + R)
- **Check**: Bucket name is exactly `tutor_documents` (no typos)

### "Row-level security policy violation"
- **Solution**: Make sure all 5 policies are **enabled** (toggle switches on)
- **Check**: Run the verify query in SQL Editor

### Admin Can't View Documents
- **Solution**: Verify admin user has `role = 'admin'` in `profiles` table
- **Query**:
  ```sql
  SELECT id, full_name, email, role 
  FROM profiles 
  WHERE role = 'admin';
  ```

### Tutor Can't Upload
- **Check**: File size < 10 MB
- **Check**: File type is PDF, JPG, or PNG
- **Check**: Tutor is logged in (authenticated)

## Files You Need

All documentation is in these files:
- `STORAGE_BUCKET_FIX.md` - Detailed guide
- `supabase/storage-bucket-setup.sql` - SQL script to run
- `SUPABASE_SETUP.md` - Updated setup guide

## Impact

**Before Fix**: 
- ❌ Tutors cannot upload verification documents
- ❌ Admins cannot review tutor applications
- ❌ Tutor verification workflow completely blocked

**After Fix**:
- ✅ Tutors can upload IC, certificates, bank statements
- ✅ Admins can view and verify documents
- ✅ Complete tutor verification workflow enabled

---

**Estimated Time**: 2-5 minutes  
**Difficulty**: Easy (just run SQL script)  
**Priority**: 🔴 CRITICAL - Blocks entire tutor verification system
