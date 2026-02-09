# Storage Bucket Fix - Tutor Documents

## Problem
**Error**: `{"statusCode":"404","error":"Bucket not found","message":"Bucket not found"}`

**Root Cause**: The `tutor_documents` storage bucket doesn't exist in Supabase, preventing:
- Tutors from uploading verification documents (IC, certificates, bank statements)
- Admins from viewing uploaded documents for verification

## Solution: Create the Storage Bucket

### Step 1: Create the Bucket in Supabase Dashboard

1. **Go to Supabase Dashboard**
   - Open your project: https://supabase.com/dashboard/project/tcobmkiexginhdgukyrw
   - Click on **Storage** in the left sidebar

2. **Create New Bucket**
   - Click **"New bucket"** button
   - **Bucket name**: `tutor_documents`
   - **Public bucket**: ❌ **UNCHECK** (This should be private!)
   - **File size limit**: 10 MB (recommended)
   - **Allowed MIME types**: Leave empty (or specify: `image/jpeg,image/png,application/pdf`)
   - Click **"Create bucket"**

### Step 2: Set Up Storage Policies (CRITICAL)

After creating the bucket, you need to set up access policies:

#### Go to Storage Policies
1. Click on the `tutor_documents` bucket
2. Click **"Policies"** tab
3. Click **"New Policy"**

#### Policy 1: Allow Tutors to Upload Their Own Documents

**Policy Name**: `Tutors can upload their own documents`

**Target roles**: `authenticated`

**Operation**: `INSERT`

**Policy Definition**:
```sql
-- Allow tutors to upload to their own folder
(
  auth.uid()::text = (storage.foldername(name))[1]
  AND 
  (storage.foldername(name))[2] IN ('ic', 'english_certificates', 'bank_statements')
)
```

**Using Builder**:
- Click **"Use the policy builder"**
- **Policy name**: `Tutors can upload their own documents`
- **Policy command**: `INSERT`
- **Target roles**: `authenticated`
- **WITH CHECK expression**: Paste the SQL above

#### Policy 2: Allow Tutors to View Their Own Documents

**Policy Name**: `Tutors can view their own documents`

**Operation**: `SELECT`

**Policy Definition**:
```sql
-- Allow tutors to view their own documents
auth.uid()::text = (storage.foldername(name))[1]
```

#### Policy 3: Allow Admins to View All Documents

**Policy Name**: `Admins can view all documents`

**Operation**: `SELECT`

**Policy Definition**:
```sql
-- Allow admins to view all tutor documents
EXISTS (
  SELECT 1 
  FROM profiles 
  WHERE profiles.id = auth.uid() 
  AND profiles.role = 'admin'
)
```

#### Policy 4: Allow Tutors to Update Their Own Documents

**Policy Name**: `Tutors can update their own documents`

**Operation**: `UPDATE`

**Policy Definition**:
```sql
-- Allow tutors to update their own documents
auth.uid()::text = (storage.foldername(name))[1]
```

#### Policy 5: Allow Tutors to Delete Their Own Documents (Optional)

**Policy Name**: `Tutors can delete their own documents`

**Operation**: `DELETE`

**Policy Definition**:
```sql
-- Allow tutors to delete their own documents
auth.uid()::text = (storage.foldername(name))[1]
```

### Step 3: Alternative - Use SQL to Create Bucket and Policies

If you prefer SQL, run this in the **SQL Editor**:

```sql
-- Create the bucket (if not exists)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'tutor_documents',
  'tutor_documents',
  false,
  10485760, -- 10 MB in bytes
  ARRAY['image/jpeg', 'image/png', 'application/pdf']
)
ON CONFLICT (id) DO NOTHING;

-- Policy 1: Tutors can upload their own documents
CREATE POLICY "Tutors can upload their own documents"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'tutor_documents'
  AND auth.uid()::text = (storage.foldername(name))[1]
  AND (storage.foldername(name))[2] IN ('ic', 'english_certificates', 'bank_statements')
);

-- Policy 2: Tutors can view their own documents
CREATE POLICY "Tutors can view their own documents"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'tutor_documents'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Policy 3: Admins can view all documents
CREATE POLICY "Admins can view all documents"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'tutor_documents'
  AND EXISTS (
    SELECT 1 
    FROM profiles 
    WHERE profiles.id = auth.uid() 
    AND profiles.role = 'admin'
  )
);

-- Policy 4: Tutors can update their own documents
CREATE POLICY "Tutors can update their own documents"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'tutor_documents'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Policy 5: Tutors can delete their own documents
CREATE POLICY "Tutors can delete their own documents"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'tutor_documents'
  AND auth.uid()::text = (storage.foldername(name))[1]
);
```

## Folder Structure

The code uploads files in this structure:
```
tutor_documents/
├── {user_id}/
│   ├── ic/
│   │   └── {timestamp}.{ext}
│   ├── english_certificates/
│   │   └── {timestamp}.{ext}
│   └── bank_statements/
│       └── {timestamp}.{ext}
```

**Example**:
```
tutor_documents/
├── abc123-def456-ghi789/
│   ├── ic/
│   │   └── 1705132800000.pdf
│   ├── english_certificates/
│   │   └── 1705132801000.jpg
│   └── bank_statements/
│       └── 1705132802000.pdf
```

## How It Works

### Tutor Upload Process
1. Tutor goes to `/tutor/profile/documents`
2. Uploads 3 files: IC, English Certificate, Bank Statement
3. Files upload to `tutor_documents/{user_id}/{folder}/`
4. File paths saved in `tutor_profiles` table:
   - `ic_url`
   - `certificate_url`
   - `bank_statement_url`
5. `verification_status` changes to `'pending'`

### Admin Review Process
1. Admin goes to `/admin/tutor-applications`
2. Sees list of pending applications
3. Clicks on a tutor to view details
4. Views uploaded documents (3 links)
5. Approves or rejects application

## Code Files Involved

### Tutor Upload
**File**: `app/tutor/profile/documents/page.tsx`
- Lines 30-36: Upload to `tutor_documents` bucket
- Lines 63-67: Update `tutor_profiles` with file paths

### Admin View
**File**: `app/admin/(protected)/tutor-applications/[tutorId]/page.tsx`
- Line 35: Get public URL from `tutor_documents` bucket
- Lines 85-123: Display document links

## Testing Steps

### Test Tutor Upload
1. Login as a tutor
2. Go to `/tutor/profile/documents`
3. Upload all 3 documents
4. Click "Submit for Verification"
5. Check Supabase Storage to verify files uploaded
6. Check `tutor_profiles` table to verify URLs saved

### Test Admin View
1. Login as admin
2. Go to `/admin/tutor-applications`
3. Click on a pending tutor
4. Click "View Document" links
5. Documents should open in new tab

## Verification Checklist

- [ ] Bucket `tutor_documents` created in Supabase
- [ ] Bucket is set to **PRIVATE** (not public)
- [ ] File size limit set to 10 MB
- [ ] Allowed MIME types configured (optional)
- [ ] 5 storage policies created and enabled
- [ ] Tutor can upload documents (test upload)
- [ ] Tutor can view own documents
- [ ] Admin can view all tutor documents
- [ ] Documents open correctly when clicked
- [ ] No "Bucket not found" error

## Common Issues

### Issue 1: Still Getting "Bucket not found"
**Solution**: Make sure bucket name is exactly `tutor_documents` (no typos, no capital letters)

### Issue 2: "New row violates row-level security policy"
**Solution**: Check that policies are enabled (toggle switch on each policy)

### Issue 3: Admin Can't View Documents
**Solution**: 
- Verify admin has `role = 'admin'` in `profiles` table
- Check that "Admins can view all documents" policy is enabled

### Issue 4: Tutor Can't Upload
**Solution**:
- Verify tutor is authenticated (logged in)
- Check file size (must be < 10 MB)
- Check file type (PDF, JPG, PNG only)
- Verify upload policy includes all 3 folders: `ic`, `english_certificates`, `bank_statements`

### Issue 5: 403 Forbidden Error
**Solution**: Check RLS policies are correctly configured. The `WITH CHECK` and `USING` clauses must match your folder structure.

## Security Notes

### Why Private Bucket?
- IC/ID documents contain sensitive personal information
- Bank statements contain financial information
- Should only be accessible by:
  - The tutor who uploaded them
  - Admins for verification purposes

### Policy Explanation

**Folder-based Access**:
```sql
auth.uid()::text = (storage.foldername(name))[1]
```
This ensures tutors can only access files in folders named with their user ID.

**Subfolder Restriction**:
```sql
(storage.foldername(name))[2] IN ('ic', 'english_certificates', 'bank_statements')
```
This ensures uploads only go to specific subfolders, preventing tutors from creating arbitrary folders.

**Admin Access**:
```sql
EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
```
This checks if the authenticated user has admin role before allowing access.

## Alternative: Use Signed URLs

If you want extra security, you can modify the admin page to use signed URLs instead of public URLs:

```tsx
// Replace line 35 in admin page
const getFileUrl = async (path: string | null) => {
  if (!path) return null;
  
  // Get signed URL (expires in 1 hour)
  const { data, error } = await supabase.storage
    .from('tutor_documents')
    .createSignedUrl(path, 3600);
  
  if (error) {
    console.error('Error creating signed URL:', error);
    return null;
  }
  
  return data.signedUrl;
};
```

**Note**: This requires making the admin page a Client Component or using Server Actions.

---

**Status**: ✅ Ready to implement  
**Priority**: 🔴 CRITICAL (Blocking tutor verification)  
**Estimated Time**: 10-15 minutes  
**Impact**: Enables entire tutor verification workflow
