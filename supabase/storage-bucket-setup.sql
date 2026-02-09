-- ============================================
-- STORAGE BUCKET SETUP FOR TUTOR DOCUMENTS
-- ============================================
-- Run this in Supabase SQL Editor to create the bucket and policies
-- For: QuickTutor tutor verification document uploads

-- ============================================
-- 1. CREATE BUCKET
-- ============================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'tutor_documents',
  'tutor_documents',
  false, -- PRIVATE bucket (not public)
  10485760, -- 10 MB in bytes
  ARRAY['image/jpeg', 'image/png', 'application/pdf']
)
ON CONFLICT (id) DO NOTHING;

-- ============================================
-- 2. DROP EXISTING POLICIES (if any)
-- ============================================

DROP POLICY IF EXISTS "Tutors can upload their own documents" ON storage.objects;
DROP POLICY IF EXISTS "Tutors can view their own documents" ON storage.objects;
DROP POLICY IF EXISTS "Admins can view all documents" ON storage.objects;
DROP POLICY IF EXISTS "Tutors can update their own documents" ON storage.objects;
DROP POLICY IF EXISTS "Tutors can delete their own documents" ON storage.objects;

-- ============================================
-- 3. CREATE STORAGE POLICIES
-- ============================================

-- Policy 1: Allow tutors to upload documents to their own folder
CREATE POLICY "Tutors can upload their own documents"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'tutor_documents'
  AND auth.uid()::text = (storage.foldername(name))[1]
  AND (storage.foldername(name))[2] IN ('ic', 'english_certificates', 'bank_statements')
);

-- Policy 2: Allow tutors to view their own documents
CREATE POLICY "Tutors can view their own documents"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'tutor_documents'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Policy 3: Allow admins to view all tutor documents (for verification)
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

-- Policy 4: Allow tutors to update their own documents
CREATE POLICY "Tutors can update their own documents"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'tutor_documents'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Policy 5: Allow tutors to delete their own documents (optional)
CREATE POLICY "Tutors can delete their own documents"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'tutor_documents'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- ============================================
-- 4. VERIFY SETUP
-- ============================================

-- Check bucket was created
SELECT * FROM storage.buckets WHERE id = 'tutor_documents';

-- Check policies were created
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
FROM pg_policies 
WHERE tablename = 'objects' 
AND policyname LIKE '%documents%'
ORDER BY policyname;

-- ============================================
-- EXPECTED RESULTS:
-- ============================================
-- Bucket: 1 row with id='tutor_documents', public=false, file_size_limit=10485760
-- Policies: 5 rows with the policy names above

-- ============================================
-- FOLDER STRUCTURE:
-- ============================================
-- tutor_documents/
-- ├── {user_id}/
-- │   ├── ic/
-- │   │   └── {timestamp}.{ext}
-- │   ├── english_certificates/
-- │   │   └── {timestamp}.{ext}
-- │   └── bank_statements/
-- │       └── {timestamp}.{ext}

-- ============================================
-- TESTING:
-- ============================================
-- 1. Login as tutor
-- 2. Go to /tutor/profile/documents
-- 3. Upload 3 documents
-- 4. Login as admin
-- 5. Go to /admin/tutor-applications
-- 6. Click on pending tutor
-- 7. Click "View Document" links
-- 8. Documents should open ✅

-- ============================================
-- TROUBLESHOOTING:
-- ============================================
-- If you get "Bucket not found":
--   - Run section 1 again
--   - Check bucket name is exactly 'tutor_documents'
--
-- If you get "Row-level security policy violation":
--   - Run sections 2 and 3 again
--   - Verify user is authenticated
--   - Check user's role in profiles table
--
-- If admin can't view documents:
--   - Verify admin has role='admin' in profiles table
--   - Check policy 3 is enabled
