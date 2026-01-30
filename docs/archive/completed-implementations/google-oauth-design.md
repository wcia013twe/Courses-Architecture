# Google OAuth Implementation Design

**Date:** 2026-01-14
**Status:** Approved
**Scope:** Add Google OAuth button to login and signup screens

---

## Overview

Add Google OAuth as a primary authentication method alongside existing email/password auth. The Google button will appear at the top of the auth card on both login and signup screens, following Google's official brand guidelines.

---

## Architecture

### Authentication Flow

1. User clicks "Continue with Google"
2. Opens Google OAuth popup via Supabase `signInWithOAuth`
3. User authorizes with Google
4. Google redirects back to `/auth?oauth=success`
5. Supabase creates session automatically
6. Existing `onAuthStateChange` listener picks up session
7. User redirected to dashboard (or onboarding if new user)

### Integration Points

**useAuth Hook (`src/hooks/useAuth.ts`):**
- Add `signInWithGoogle()` method
- Uses `supabase.auth.signInWithOAuth({ provider: 'google' })`
- Returns `{ error: AuthError | null }`
- Consistent with existing auth methods

**No changes needed:**
- Session management (already handled by `onAuthStateChange`)
- Profile creation (existing flow handles OAuth users)
- Routing logic (ProtectedRoute handles onboarding check)

---

## UI Implementation

### Layout Structure

```
┌─────────────────────────────────┐
│ Card Header                     │
│ - Title: "Sign In" / "Create Account" │
│ - Description                   │
├─────────────────────────────────┤
│ Card Content                    │
│                                 │
│ [G] Continue with Google        │ ← New
│                                 │
│ ─── Or continue with email ───  │ ← New
│                                 │
│ Email field                     │
│ Password field                  │
│ [Sign In / Create Account]      │
│                                 │
│ Links (forgot password, etc.)   │
└─────────────────────────────────┘
```

### Button Styling

**Official Google brand style:**
- White background (`bg-white`)
- Dark text (`text-gray-700`)
- Subtle border (`border border-gray-300`)
- Google "G" logo (inline SVG, 20x20px)
- Text: "Continue with Google"
- Full width (`w-full`)
- Hover state: slight shadow

**Divider styling:**
- Horizontal line with centered text
- Text: "Or continue with email"
- Muted colors (`text-muted-foreground`)
- 16px vertical spacing (`my-4`)

### Visibility Rules

**Show Google button on:**
- ✅ Login mode
- ✅ Signup mode

**Hide Google button on:**
- ❌ Forgot password mode (email-only flow)
- ❌ Reset password mode (email-only flow)

---

## Error Handling

### OAuth Callback Handling

On component mount, check URL search params:
```typescript
const error = searchParams.get('error');
const errorDescription = searchParams.get('error_description');
```

### Error Scenarios

| Scenario | User Message |
|----------|-------------|
| User cancels popup | "Sign-in was cancelled" |
| OAuth misconfigured | "Google sign-in unavailable, please use email" |
| Network failure | "Connection failed, please try again" |
| Popup blocked | "Please allow popups for Google sign-in" |

### Loading States

- Disable Google button during OAuth flow
- Show spinner: `<Loader2 className="mr-2 h-4 w-4 animate-spin" />`
- Reuse existing `isSubmitting` state
- Prevent double-clicks

---

## Security

**Handled by Supabase:**
- PKCE flow (Proof Key for Code Exchange)
- State token validation
- Token exchange and storage
- Session management

**Client requirements:**
- No client-side secrets needed
- Google provider enabled in Supabase Dashboard ✓
- Redirect URL whitelisted: `https://your-domain.com/auth`

**No additional security code needed** - Supabase handles OAuth security completely.

---

## Implementation Files

### Files to Modify

1. **`src/hooks/useAuth.ts`**
   - Add `signInWithGoogle()` method
   - ~10 lines of code

2. **`src/pages/Auth.tsx`**
   - Add Google button component
   - Add divider component
   - Add OAuth callback handler
   - Add `handleGoogleSignIn` function
   - ~50 lines of code

### No Files Created

All changes are modifications to existing files.

---

## Testing Plan

### Manual Testing

1. **Login with Google (new user):**
   - Click "Continue with Google"
   - Authorize with Google account
   - Verify redirected to onboarding
   - Verify profile created in database

2. **Login with Google (existing user):**
   - Create account via email first
   - Log out
   - Click "Continue with Google" with same email
   - Verify redirected to dashboard
   - Verify no duplicate profile

3. **Cancel OAuth flow:**
   - Click "Continue with Google"
   - Cancel/close popup
   - Verify error message shown
   - Verify can retry

4. **Error handling:**
   - Test with popup blocker enabled
   - Test with network disconnected
   - Verify friendly error messages

### Edge Cases

- User already has email/password account, signs in with Google (same email)
- User switches between email and Google auth methods
- OAuth callback with error parameter
- Multiple tabs open during OAuth

---

## Success Metrics

**Implementation complete when:**
- ✅ Google button appears on login and signup
- ✅ OAuth flow completes successfully
- ✅ New users redirected to onboarding
- ✅ Existing users redirected to dashboard
- ✅ Errors handled gracefully
- ✅ Visual design matches Google brand guidelines
- ✅ Works in light and dark mode
- ✅ No console errors

---

## Rollback Plan

If issues occur:
1. Remove Google button from `Auth.tsx`
2. Remove `signInWithGoogle` from `useAuth.ts`
3. Email/password auth continues to work

**Risk level:** Low - OAuth is additive, doesn't affect existing auth.

---

## Future Enhancements

**Not included in this implementation:**
- Other OAuth providers (GitHub, Microsoft, etc.)
- Account linking UI (merge OAuth and email accounts)
- OAuth account disconnection in settings
- Custom OAuth scopes (email + profile is default)

These can be added later if needed.

---

## References

- Supabase OAuth docs: https://supabase.com/docs/guides/auth/social-login
- Google brand guidelines: https://developers.google.com/identity/branding-guidelines
- React Router useSearchParams: https://reactrouter.com/en/main/hooks/use-search-params
