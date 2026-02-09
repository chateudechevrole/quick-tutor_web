# Supabase Configuration for QuickTutor

## Fix Signup 400 Error

The 400 error during signup is usually caused by Supabase email confirmation settings. Here's how to fix it:

### Option 1: Disable Email Confirmation (Recommended for Development)

1. Go to your Supabase project dashboard
2. Navigate to **Authentication** → **Settings** → **Email Auth**
3. Find **"Enable email confirmations"**
4. **Turn OFF** email confirmations
5. Save the settings

This allows users to sign up immediately without email confirmation.

### Option 2: Keep Email Confirmation Enabled

If you want to keep email confirmation enabled:

1. Go to **Authentication** → **URL Configuration**
2. Add your site URL: `http://localhost:3000` (for development)
3. Add redirect URLs: `http://localhost:3000/auth/callback`
4. For production, add your production URL as well

### Configure Redirect URLs

1. Go to **Authentication** → **URL Configuration**
2. Under **Redirect URLs**, add:
   - `http://localhost:3000/auth/callback` (development)
   - `https://yourdomain.com/auth/callback` (production)

### Email Templates (Optional)

If using email confirmation, you can customize the email templates in:
**Authentication** → **Email Templates**

Make sure the confirmation link points to: `{{ .SiteURL }}/auth/callback?token={{ .TokenHash }}&type=email`

## Other Common Issues

### "Email already registered"
- The user already has an account. They should use the login page instead.

### "Invalid email format"
- Make sure the email is properly formatted (e.g., `user@example.com`)
- Check for any extra spaces or special characters

### RLS Policy Errors
- Make sure you've run both `schema.sql` and `rls.sql` in the Supabase SQL Editor
- Check that RLS is enabled on all tables

## Testing

After configuring:
1. Try signing up with a new email address
2. If email confirmation is enabled, check your email and click the confirmation link
3. If disabled, you should be able to sign up and login immediately

---

## Storage Buckets Setup

### Required Buckets

QuickTutor requires 2 storage buckets:

1. **avatars** - Public bucket for profile pictures
2. **tutor_documents** - Private bucket for verification documents

### Fix "Bucket not found" Error

If you see `{"statusCode":"404","error":"Bucket not found"}` when uploading tutor documents:

#### Quick Fix: Run SQL Script

1. Go to **Supabase Dashboard** → **SQL Editor**
2. Click **"New query"**
3. Copy and paste the contents of `supabase/storage-bucket-setup.sql`
4. Click **"Run"**
5. Verify in the results that bucket and policies were created

#### Manual Setup: Create via Dashboard

**Step 1: Create Bucket**
1. Go to **Storage** in Supabase Dashboard
2. Click **"New bucket"**
3. **Name**: `tutor_documents`
4. **Public**: ❌ UNCHECK (must be private!)
5. **File size limit**: 10 MB
6. **Allowed MIME types**: `image/jpeg,image/png,application/pdf`
7. Click **"Create"**

**Step 2: Create Policies**
1. Click on `tutor_documents` bucket
2. Go to **"Policies"** tab
3. Create 5 policies (see `supabase/storage-bucket-setup.sql` for SQL)

### Verify Setup

Run this query in SQL Editor:
```sql
-- Check bucket exists
SELECT * FROM storage.buckets WHERE id = 'tutor_documents';

-- Check policies exist
SELECT policyname 
FROM pg_policies 
WHERE tablename = 'objects' 
AND policyname LIKE '%documents%';
```

Expected: 1 bucket row, 5 policy rows

### What These Buckets Are For

- **avatars**: User profile pictures (students, tutors, admins)
- **tutor_documents**: IC, English certificates, bank statements for tutor verification

### Security

- `avatars` is **public** - anyone can view profile pictures
- `tutor_documents` is **private** - only the tutor and admins can view

For detailed documentation, see: `STORAGE_BUCKET_FIX.md`

---

