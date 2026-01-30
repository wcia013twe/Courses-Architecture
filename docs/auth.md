# Authentication Documentation

**Version:** 1.0
**Last Updated:** 2026-01-26

---

## Auth Source of Truth

Supabase Auth is the single source of truth for authentication state.

**Key Components:**

- **Supabase Auth Service**: Manages user creation, password hashing, email verification, session tokens, and OAuth providers
- **Auth State**: Lives in `auth.users` table (managed by Supabase)
- **Client Configuration** (`src/integrations/supabase/client.ts`):
  - Uses Supabase JS SDK with `persistSession: true`
  - Tokens stored in browser localStorage
  - Auto-refresh enabled (`autoRefreshToken: true`)
  - Handles session persistence across page reloads

**User Profiles** (`public.profiles` table):
- Auto-created on signup via trigger `on_auth_user_created`
- Stores user metadata: full_name, avatar_url, location, experience level, onboarding status
- Linked to auth.users via foreign key (id)
- Has RLS policies to restrict access to own profile

**Session Flow:**
1. User authenticates via Supabase Auth
2. Auth token (JWT) stored in localStorage
3. Token automatically refreshed before expiry
4. Session listener (`useAuth` hook) monitors auth state changes
5. Profile data fetched via RLS-protected query

---

## Signup Flow

**Step-by-step signup process:**

1. **User enters email & password** on `/auth` page
   - Email validated (valid format, max 255 chars)
   - Password validated (min 8 chars, max 72 chars)
   - Password strength indicator shown during signup

2. **Client calls `signUp(email, password)`** via `useAuth` hook
   - Calls `supabase.auth.signUp()` with redirect URL
   - Redirect target: `${origin}/onboarding`
   - Email not auto-confirmed (verification required)

3. **Supabase creates user**
   - Hashes password with bcrypt
   - Creates entry in `auth.users`
   - Generates verification email

4. **Trigger auto-creates profile**
   - `on_auth_user_created` trigger fires
   - Inserts minimal profile row (id only)
   - Other fields default to NULL or false

5. **Verification email sent**
   - Contains one-time link with token
   - Link redirects to `/auth?mode=verify-email`
   - User must click link to confirm email

6. **User clicks email link**
   - Token validated by Supabase
   - Email marked as verified
   - User redirected to `/onboarding` (via redirect URL)

7. **Onboarding flow**
   - User completes placement questions
   - Onboarding scoring calculates level placement
   - Profile updated: `onboarding_completed = true`

8. **Redirect to dashboard**
   - `Auth.tsx` detects `isAuthenticated` + `onboarding_completed`
   - Navigates to `/dashboard`

**Error Handling:**
- Duplicate email: "User already registered"
- Invalid format: "Enter a valid email address"
- Weak password: "Password must be at least 8 characters"
- Network error: Shows error message, user can retry

---

## Login Flow

**Step-by-step login process:**

1. **User enters email & password** on `/auth` page
   - Same validation as signup (email format, password length)

2. **Client calls `signIn(email, password)`** via `useAuth` hook
   - Calls `supabase.auth.signInWithPassword()`
   - No redirect URL (login is immediate)

3. **Supabase verifies credentials**
   - Looks up user by email
   - Compares password hash
   - Validates email is verified

4. **Auth state updated**
   - Session created with JWT token
   - Token stored in localStorage
   - `onAuthStateChange` listener fires
   - `useAuth` hook updates `authState`

5. **Profile loaded**
   - `useProfile` hook queries `profiles` table
   - Fetch is RLS-protected (can only see own profile)
   - Profile cached for 5 minutes (staleTime: 1000 * 60 * 5)

6. **Navigation logic**
   - `Auth.tsx` checks both `isAuthenticated` and `onboarding_completed`
   - If `onboarding_completed = false`: redirect to `/onboarding`
   - If `onboarding_completed = true`: redirect to `/dashboard`

7. **Dashboard loads**
   - User sees personalized content
   - Progress data loaded from progress tables
   - Leaderboard and cohort data available

**Error Handling:**
- Invalid credentials: "Invalid email or password. Please check your credentials and try again."
- Email not verified: "Please verify your email address before signing in. Check your inbox for the verification link."
- Account locked: Supabase returns error message
- Network error: Shows error message, user can retry

**OAuth Login (Google):**

1. User clicks "Sign In With Google"
2. `signInWithGoogle()` calls `supabase.auth.signInWithOAuth(provider: 'google')`
3. Browser opens Google consent screen
4. User grants permission
5. OAuth popup redirects back to `/auth`
6. Supabase extracts OAuth token and creates/updates user
7. Session created automatically
8. Navigation logic same as password login

**OAuth Error Handling:**
- Popup blocked: Browser handles, no app error
- User cancels: Redirect includes `error=access_denied`
- Network error: Redirect includes `error` and `error_description`
- App detects OAuth params and displays error message

---

## Roles & Permissions

**User Types:**

1. **Learner** (Default role)
   - Can view their own profile
   - Can update their own profile
   - Can complete lessons and tasks
   - Can submit task proofs for review
   - Can view all community content
   - Can create/edit/delete own community posts

2. **Admin**
   - Entry via `admin_users` table (email allowlist)
   - Can view all submissions in review queue
   - Can approve/reject task submissions
   - Can leave comments on submissions
   - Can search and view user details
   - Can access admin dashboard at `/admin`
   - Checked via `is_user_admin(email)` RPC function

**Authorization Model:**

- **Row-level Security (RLS)**: Enforced at database level
- **Admin Check**: Email-based allowlist in `admin_users` table
- **No Role Column**: System uses table membership (`admin_users`) instead of role enum
- **JWT Email**: Admin checks use `auth.jwt()->>'email'` for lookups

**Adding Admin:**
```sql
INSERT INTO admin_users (user_id, email, created_by)
VALUES (
  (SELECT id FROM auth.users WHERE email = 'admin@example.com'),
  'admin@example.com',
  (SELECT id FROM auth.users WHERE email = 'admin@example.com')
);
```

---

## RLS Patterns

**Pattern 1: User Owns Resource (Self-access)**

```sql
-- Users can view their own profile
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

-- Users can update their own profile
CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);
```

**Pattern 2: Author Owns Resource (Content ownership)**

```sql
-- Users can create own threads
CREATE POLICY "Users can create own threads" ON public.community_threads
  FOR INSERT WITH CHECK (auth.uid() = author_id);

-- Users can update own threads
CREATE POLICY "Users can update own threads" ON public.community_threads
  FOR UPDATE USING (auth.uid() = author_id);
```

**Pattern 3: Authenticated Users Can Read (Public community)**

```sql
-- Everyone can view threads
CREATE POLICY "Authenticated users can view all threads" ON public.community_threads
  FOR SELECT USING (true);
```

**Pattern 4: Admin Access (Email-based allowlist)**

```sql
-- Admins can view submissions
CREATE POLICY "View comments if owner or admin" ON submission_comments
  FOR SELECT USING (
    EXISTS(
      SELECT 1 FROM user_task_progress utp
      WHERE utp.id = submission_id
      AND (
        utp.user_id = auth.uid()
        OR EXISTS(SELECT 1 FROM admin_users WHERE email = auth.jwt()->>'email')
      )
    )
  );

-- Admins can create comments
CREATE POLICY "Admins can create comments" ON submission_comments
  FOR INSERT WITH CHECK (
    EXISTS(SELECT 1 FROM admin_users WHERE email = auth.jwt()->>'email')
  );
```

**Pattern 5: Owner or Admin (Hybrid access)**

```sql
-- View submission if you own it or are admin
CREATE POLICY "View comments if owner or admin" ON submission_comments
  FOR SELECT USING (
    utp.user_id = auth.uid()
    OR EXISTS(SELECT 1 FROM admin_users WHERE email = auth.jwt()->>'email')
  );
```

**Pattern 6: Storage Bucket Access (Avatar uploads)**

```sql
-- Users can upload their own avatar
CREATE POLICY "Users can upload their own avatar" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'avatars'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- Anyone can view avatars (public)
CREATE POLICY "Anyone can view avatars" ON storage.objects
  FOR SELECT USING (bucket_id = 'avatars');
```

**Key RLS Principles:**

- **`auth.uid()`**: Current user's ID from JWT
- **`auth.jwt()->>'email'`**: Current user's email from JWT (used for admin checks)
- **`USING` clause**: Applied to SELECT, UPDATE, DELETE
- **`WITH CHECK` clause**: Applied to INSERT, UPDATE
- **`EXISTS` subquery**: Check relationships across tables
- **No table qualifiers**: Use table aliases if ambiguity (e.g., `au.user_id`)

---

## Auth Edge Cases

**1. Session Expiry & Token Refresh**

- **Token lifespan**: Supabase default is 1 hour for access token
- **Auto-refresh**: Enabled in client config
- **Refresh window**: Supabase automatically refreshes before expiry
- **Expired session**: If refresh fails, user automatically logged out
- **User triggered**: `signOut()` explicitly clears session

**2. Email Verification**

- **Required**: Must verify email before first login
- **Verification link**: One-time use, expires after 24 hours
- **Resend**: User can request resend verification email from signup page
- **Unverified login attempt**: Returns error "Email not confirmed"
- **After verification**: User can login immediately

**3. Password Reset Flow**

- **Initiate**: User enters email → calls `resetPassword(email)`
- **Email sent**: Contains one-time reset link
- **Link expires**: After 24 hours (Supabase default)
- **Reset page**: `/auth?mode=reset-password`
- **Update password**: Calls `updatePassword(newPassword)`
- **One-time use**: Link valid only once
- **Auto-login**: Not automatic; user must login after reset

**4. Concurrent Auth State Changes**

- **Multiple tabs**: LocalStorage synced automatically
- **Token refresh**: Listeners notified in all tabs
- **Logout in one tab**: All tabs receive logout event
- **Storage event**: Supabase listens to storage changes across tabs

**5. Network Failures**

- **During signup**: Error shown; user can retry
- **During login**: Error shown; user can retry
- **During OAuth**: Popup closes; error params in URL redirect
- **During token refresh**: User stays logged in while retry happens
- **Persistent failure**: User eventually logged out

**6. OAuth Provider Issues**

- **Google signup missing data**: Email still populated from Google
- **Account already exists**: Supabase links to existing account
- **Provider mismatch**: Different provider on same email creates separate account
- **Email not provided**: OAuth fails; shown as "unavailable"

**7. Profile Auto-creation**

- **On signup**: Trigger creates profile immediately
- **Missing profile**: `useProfile` hook auto-creates on first fetch
- **Race condition**: Insert only happens if profile doesn't exist
- **Fallback**: Component handles null profile gracefully

**8. Admin Authorization Edge Case**

- **Admin status cached**: 5-minute cache in React Query
- **Admin removal**: User must logout/login for status to clear
- **Permission denied**: RPC function throws error, admin sees 500
- **Admin table missing**: Returns false; user treated as learner

**9. Protected Route Redirect Chain**

- **Not authenticated**: → `/auth`
- **Authenticated, not onboarded**: → `/onboarding`
- **Authenticated, onboarded**: → `/dashboard`
- **Prevent loops**: Route checks current location before redirect
- **Race condition**: Loading states prevent flashing

**10. Storage Token Lifetime**

- **Session tokens**: Stored in localStorage
- **SessionStorage alternative**: Not used; persistence needed
- **Clearing storage**: `signOut()` clears tokens automatically
- **Manual deletion**: Tokens become invalid immediately

**Error Recovery Patterns:**

| Scenario | User Action | Result |
|----------|-------------|--------|
| Expired session, auto-refresh succeeds | Continue using app | Seamless, user unaware |
| Expired session, auto-refresh fails | Any action | Logged out, redirect to `/auth` |
| Token corrupted in localStorage | Page reload | `getSession()` returns null, user logged out |
| Network timeout on profile fetch | Wait | Retry happens automatically (React Query) |
| Admin status check fails | Try admin feature | Error toast, redirect to dashboard |
| Email verification expires | Click old link | Error from Supabase, user can resend |
| Password reset link expires | Click old link | Error from Supabase, user can resend |
| OAuth popup blocked | Click Google button | Browser handles, no error shown |
| OAuth token invalid | Complete OAuth flow | Supabase rejects, redirect with error params |

