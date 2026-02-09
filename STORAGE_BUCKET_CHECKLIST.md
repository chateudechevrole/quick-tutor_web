# ✅ CHECKLIST: Fix "Bucket Not Found" Error

## Quick Action Items

Follow these steps in order:

### Step 1: Open Supabase Dashboard
- [ ] Go to https://supabase.com/dashboard/project/tcobmkiexginhdgukyrw
- [ ] Make sure you're logged in

### Step 2: Open SQL Editor
- [ ] Click **"SQL Editor"** in left sidebar
- [ ] Click **"New query"** button

### Step 3: Run Storage Setup Script
- [ ] Open file: `supabase/storage-bucket-setup.sql` (in your project)
- [ ] Copy **ALL** the contents (Cmd/Ctrl + A, then Cmd/Ctrl + C)
- [ ] Paste into SQL Editor (Cmd/Ctrl + V)
- [ ] Click **"Run"** button (or press Cmd/Ctrl + Enter)
- [ ] Wait for "Success" message

### Step 4: Verify Bucket Created
- [ ] Click **"Storage"** in left sidebar
- [ ] See `tutor_documents` bucket in the list
- [ ] Click on `tutor_documents`
- [ ] See **"Public: false"** (it should NOT be public)

### Step 5: Verify Policies Created
- [ ] In the `tutor_documents` bucket, click **"Policies"** tab
- [ ] See 5 policies listed:
  - [ ] "Tutors can upload their own documents"
  - [ ] "Tutors can view their own documents"
  - [ ] "Admins can view all documents"
  - [ ] "Tutors can update their own documents"
  - [ ] "Tutors can delete their own documents"
- [ ] All 5 policies should have toggle switches **ON** (enabled)

### Step 6: Test Tutor Upload
- [ ] Open your app: http://localhost:3000
- [ ] Login as a tutor (or create new tutor account)
- [ ] Navigate to: `/tutor/profile/documents`
- [ ] Upload 3 test documents:
  - [ ] IC / ID document (PDF, JPG, or PNG)
  - [ ] English Certificate (PDF, JPG, or PNG)
  - [ ] Bank Statement (PDF, JPG, or PNG)
- [ ] Click **"Submit for Verification"**
- [ ] **✅ NO ERROR** - Should see success message (not "Bucket not found")
- [ ] **✅ STATUS CHANGED** - Tutor profile verification_status should be "pending"

### Step 7: Verify Files in Storage
- [ ] Go back to Supabase Dashboard → Storage
- [ ] Click on `tutor_documents` bucket
- [ ] See folder with tutor's user ID
- [ ] Click folder → See 3 subfolders:
  - [ ] `ic/`
  - [ ] `english_certificates/`
  - [ ] `bank_statements/`
- [ ] Each folder should contain 1 uploaded file

### Step 8: Test Admin View
- [ ] Login as admin
- [ ] Navigate to: `/admin/tutor-applications`
- [ ] See the tutor in "Pending" list
- [ ] Click on tutor's name
- [ ] See 3 "View Document" links
- [ ] Click each link:
  - [ ] IC document opens in new tab
  - [ ] Certificate opens in new tab
  - [ ] Bank statement opens in new tab
- [ ] **✅ NO ERROR** - All documents visible (not "Bucket not found")

### Step 9: Test Approval Flow
- [ ] Still on admin page viewing tutor
- [ ] Click **"Approve"** button
- [ ] Tutor status changes to "approved"
- [ ] **✅ COMPLETE** - Tutor verification workflow working!

## Troubleshooting

### ❌ Still seeing "Bucket not found"
**Fix**:
- [ ] Refresh page (Cmd/Ctrl + R)
- [ ] Clear browser cache (Cmd/Ctrl + Shift + R)
- [ ] Run SQL script again
- [ ] Check bucket name is exactly `tutor_documents` (no typos)

### ❌ "Row-level security policy violation"
**Fix**:
- [ ] Go to Storage → tutor_documents → Policies
- [ ] Make sure all 5 policies are **enabled** (toggle ON)
- [ ] Re-run SQL script sections 2 and 3

### ❌ Admin can't see documents
**Fix**:
- [ ] Check admin user's role in database:
  ```sql
  SELECT id, email, role FROM profiles WHERE role = 'admin';
  ```
- [ ] Make sure role is exactly `'admin'` (not `'Admin'` or anything else)

### ❌ Upload fails with "File too large"
**Fix**:
- [ ] Check file size < 10 MB
- [ ] Compress file if needed
- [ ] Try different file

### ❌ Upload fails with "Invalid file type"
**Fix**:
- [ ] Only PDF, JPG, PNG allowed
- [ ] Check file extension
- [ ] Convert file to allowed format

## Success Criteria

All these should be ✅:
- [ ] Bucket `tutor_documents` exists and is private
- [ ] 5 security policies created and enabled
- [ ] Tutor can upload 3 documents without error
- [ ] Files appear in Storage under tutor's user ID folder
- [ ] Admin can view all 3 documents
- [ ] Documents open correctly in new tab
- [ ] No "Bucket not found" errors anywhere
- [ ] Tutor verification workflow works end-to-end

## Time Estimate
- **Setup (Steps 1-5)**: 2-3 minutes
- **Testing (Steps 6-9)**: 3-5 minutes
- **Total**: 5-8 minutes

## Priority Level
🔴 **CRITICAL** - Blocks entire tutor verification system

## Documentation References
- Quick fix: `STORAGE_BUCKET_QUICK_FIX.md`
- Detailed guide: `STORAGE_BUCKET_FIX.md`
- SQL script: `supabase/storage-bucket-setup.sql`
- Complete summary: `STORAGE_BUCKET_COMPLETE_SUMMARY.md`
- Setup guide: `SETUP.md` (updated)

---

## After Completion

Once all checkboxes are ✅, you can:
1. ✅ Accept tutor applications with document verification
2. ✅ Allow tutors to update their verification documents
3. ✅ Have admins review and approve/reject applications
4. ✅ Complete the tutor onboarding flow

**The tutor verification system is now fully functional!** 🎉
