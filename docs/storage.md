# Supabase Storage Setup

**Version:** 1.0
**Last Updated:** 2026-01-26

---

## Table of Contents
1. [Overview](#overview)
2. [Avatar Storage](#avatar-storage)
3. [Task Submission Files](#task-submission-files)
4. [Alternative Storage Options](#alternative-storage-options)
5. [Security Best Practices](#security-best-practices)
6. [Troubleshooting](#troubleshooting)

---

## Overview

This guide covers all Supabase Storage setup for the platform, including user avatars and task submission file uploads.

**Storage Buckets:**
1. **avatars** - User profile images (public)
2. **task-submissions** - Student task files (private)

---

## Avatar Storage

### Do I Need This?

**YES** - Required for the onboarding flow and profile pages

### Step 1: Create Storage Bucket

In Supabase Dashboard → Storage → Create bucket:

```
Name: avatars
Public: Yes (allows public access to profile images)
File size limit: 5 MB
Allowed MIME types: image/jpeg, image/png, image/gif, image/webp
```

### Step 2: Set Up Storage Policies

Run this in SQL Editor:

```sql
-- Allow authenticated users to upload their own avatar
CREATE POLICY "Users can upload own avatar"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'avatars' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow authenticated users to update their own avatar
CREATE POLICY "Users can update own avatar"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'avatars' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow everyone to view avatars (public bucket)
CREATE POLICY "Anyone can view avatars"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'avatars');

-- Allow users to delete their own avatar
CREATE POLICY "Users can delete own avatar"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'avatars' AND
  (storage.foldername(name))[1] = auth.uid()::text
);
```

### File Organization

Avatars are stored with the following structure:

```
avatars/
├── <user_id_1>/
│   └── avatar.jpg (or .png, .gif, .webp)
├── <user_id_2>/
│   └── avatar.png
└── <user_id_3>/
    └── avatar.jpg
```

Each user has one avatar file. When uploading a new avatar, the old one is automatically replaced (using `upsert: true`).

### Usage

The `useProfile` hook includes an `uploadAvatar` function:

```typescript
import { useProfile } from '@/hooks/useProfile';

function ProfileComponent() {
  const { uploadAvatar } = useProfile();

  const handleFileSelect = async (file: File) => {
    try {
      const avatarUrl = await uploadAvatar(file);
      console.log('Avatar uploaded:', avatarUrl);
    } catch (error) {
      console.error('Upload failed:', error);
    }
  };

  return (
    <input
      type="file"
      accept="image/*"
      onChange={(e) => {
        const file = e.target.files?.[0];
        if (file) handleFileSelect(file);
      }}
    />
  );
}
```

### Image Specifications

**Recommended:**
- Format: JPG or PNG
- Size: 400x400 pixels (square)
- File size: < 1 MB

**Accepted:**
- Formats: JPG, PNG, GIF, WebP
- Max file size: 5 MB
- Any aspect ratio (will be cropped to square in UI)

### Security

- Users can only upload/update/delete their own avatar
- Avatars are publicly viewable (necessary for display in UI)
- File path structure (`user_id/avatar.ext`) ensures isolation
- File size limit prevents abuse

### Testing

After setup, test the avatar upload flow:

1. Go to onboarding → Profile Image screen
2. Upload an image
3. Verify it appears in the preview
4. Continue through onboarding
5. Check profile page to confirm avatar persists

---

## Task Submission Files

### Do I Need This?

**NO** - If you only use text submissions (`proof_text`)
**YES** - If you want users to upload files (`proof_file_url`)

**Note:** Currently, file uploads are disabled in the UI with "Coming Soon" messages. This setup is for future implementation.

### Step 1: Create Storage Bucket

In Supabase Dashboard → Storage → Create bucket:

```
Name: task-submissions
Public: No (keep private)
File size limit: 10 MB (or your preference)
Allowed MIME types: (optional - restrict to PDF, images, etc.)
```

### Step 2: Set Up Storage Policies

Run this in SQL Editor:

```sql
-- Allow authenticated users to upload their own files
CREATE POLICY "Users can upload own task submissions"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'task-submissions' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow users to view their own files
CREATE POLICY "Users can view own task submissions"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'task-submissions' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow admins to view all submissions (optional)
CREATE POLICY "Admins can view all task submissions"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'task-submissions' AND
  EXISTS (
    SELECT 1 FROM admin_users
    WHERE email = auth.jwt()->>'email'
  )
);
```

### File Organization

Recommended folder structure:

```
task-submissions/
├── <user_id_1>/
│   ├── task-1-1-1234567890.pdf
│   ├── task-1-2-1234567891.jpg
│   └── task-2-1-1234567892.docx
├── <user_id_2>/
│   └── task-1-1-1234567893.pdf
```

This keeps files isolated per user for security.

### Upload Component Example

```typescript
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

function TaskFileUpload({ taskId, onUploadComplete }) {
  const { user } = useAuth();
  const [uploading, setUploading] = useState(false);

  const handleFileUpload = async (file: File) => {
    if (!user) return;

    setUploading(true);
    try {
      // Create unique file path
      const fileExt = file.name.split('.').pop();
      const fileName = `${taskId}-${Date.now()}.${fileExt}`;
      const filePath = `${user.id}/${fileName}`;

      // Upload to Supabase Storage
      const { data, error } = await supabase.storage
        .from('task-submissions')
        .upload(filePath, file);

      if (error) throw error;

      // For private buckets, use signed URL:
      const { data: urlData, error: urlError } = await supabase.storage
        .from('task-submissions')
        .createSignedUrl(filePath, 3600); // 1 hour expiry

      if (urlError) throw urlError;

      onUploadComplete(urlData.signedUrl);
    } catch (error) {
      console.error('Upload failed:', error);
      alert('Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <input
        type="file"
        accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFileUpload(file);
        }}
        disabled={uploading}
      />
      {uploading && <p>Uploading...</p>}
    </div>
  );
}
```

### Usage in Submission Flow

```typescript
function TaskSubmissionForm({ taskId, levelId }) {
  const { submitTask } = useProgress();
  const [proofFileUrl, setProofFileUrl] = useState('');

  const handleSubmit = async () => {
    await submitTask({
      taskId,
      levelId,
      proofFileUrl, // URL from Supabase Storage
    });
  };

  return (
    <div>
      <TaskFileUpload
        taskId={taskId}
        onUploadComplete={(url) => {
          setProofFileUrl(url);
          console.log('File uploaded:', url);
        }}
      />
      <button onClick={handleSubmit} disabled={!proofFileUrl}>
        Submit
      </button>
    </div>
  );
}
```

### Supported File Types

Configure in your Supabase bucket settings:

**Documents:**
- PDF: `application/pdf`
- Word: `application/msword`, `application/vnd.openxmlformats-officedocument.wordprocessingml.document`

**Images:**
- JPEG: `image/jpeg`
- PNG: `image/png`
- GIF: `image/gif`

**Video:**
- MP4: `video/mp4`
- MOV: `video/quicktime`

### File Size Limits

Default Supabase free tier: **50 MB per file**

Recommended limits:
- Images: 5 MB
- Documents: 10 MB
- Videos: 50 MB (or use external hosting like YouTube/Vimeo)

---

## Alternative Storage Options

Instead of Supabase Storage, you can use:

### Cloudinary (Images/Videos)

```typescript
// Upload to Cloudinary
const formData = new FormData();
formData.append('file', file);
formData.append('upload_preset', 'your_preset');

const response = await fetch(
  'https://api.cloudinary.com/v1_1/your_cloud_name/upload',
  { method: 'POST', body: formData }
);

const data = await response.json();
const fileUrl = data.secure_url;
```

### AWS S3

Use `@aws-sdk/client-s3` for direct uploads

### Google Drive / Dropbox

Users paste share links instead of uploading

### Quick Decision Guide

**Use text-only if:**
- Submissions are written responses
- Users paste URLs/links
- No file uploads needed

**Use Supabase Storage if:**
- Small files (PDFs, images)
- <1000 users
- Want simple setup

**Use external storage (Cloudinary/S3) if:**
- Large files (videos)
- >10,000 users
- Need advanced processing (thumbnails, compression)

---

## Security Best Practices

1. **Validate file types** - Check MIME types before upload
2. **Scan for malware** - Use services like VirusTotal API (optional)
3. **Limit file sizes** - Prevent abuse
4. **Use signed URLs** - For private files, don't expose permanent URLs
5. **Organize by user ID** - Prevent unauthorized access

### Signed URLs for Private Files

For private buckets, use signed URLs with expiration:

```typescript
// Create a signed URL that expires in 1 hour
const { data, error } = await supabase.storage
  .from('task-submissions')
  .createSignedUrl(filePath, 3600);

// Use data.signedUrl for temporary access
```

---

## Storage Costs

**Supabase Free Tier:**
- 1 GB storage included
- Upgrade to Pro: $25/mo for 100 GB

**Estimate:**
- Average file: 2 MB
- 1000 users × 10 submissions = 20,000 files
- 20,000 × 2 MB = 40 GB storage needed

---

## Troubleshooting

### "Access denied" errors

**Fix:**
- Check storage policies allow the user
- Verify bucket_id matches
- Check user is authenticated

**Debug:**
```sql
-- Check if policies exist
SELECT schemaname, tablename, policyname
FROM pg_policies
WHERE tablename = 'objects';
```

### Files not appearing

**Fix:**
- Check file path matches policy expectations
- Verify upload completed successfully
- Check Supabase Dashboard → Storage → Bucket

**Debug:**
```typescript
// List files in bucket
const { data, error } = await supabase.storage
  .from('avatars')
  .list(user.id);

console.log('Files:', data);
```

### Slow uploads

**Fix:**
- Compress files before upload
- Use direct uploads (client → Storage) not via server
- Consider CDN for serving files

**Optimization:**
```typescript
// Compress image before upload
import imageCompression from 'browser-image-compression';

const options = {
  maxSizeMB: 1,
  maxWidthOrHeight: 1920,
  useWebWorker: true
};

const compressedFile = await imageCompression(file, options);
// Now upload compressedFile
```

### Images not displaying

**Fix:**
- Check the bucket is set to "Public" (for avatars)
- Verify the public URL is correct
- Check browser console for CORS errors

**Debug:**
```typescript
// Get public URL
const { data } = supabase.storage
  .from('avatars')
  .getPublicUrl(filePath);

console.log('Public URL:', data.publicUrl);
```

---

**End of Documentation**
