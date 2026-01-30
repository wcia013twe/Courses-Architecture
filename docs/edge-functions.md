# Edge Functions Reference

**Version 1.0**

## Edge Function Overview

Supabase Edge Functions are TypeScript/JavaScript functions deployed on Deno that run server-side. They serve as secure API proxies and authentication handlers, protecting API keys and implementing business logic without exposing sensitive information to the client.

**Architecture:**
- **Runtime:** Deno (TypeScript/JavaScript runtime)
- **Deployment:** Supabase Cloud
- **Access:** Via `supabase.functions.invoke()` in the frontend
- **Security:** Functions receive user authentication context and can access Supabase database
- **CORS:** Configured on each function for cross-origin requests

## Function Registry

| Name | Trigger | Auth Required | Side Effects | Called By |
|------|---------|---------------|--------------|-----------|
| `cloudflare-auth` | POST `/functions/v1/cloudflare-auth` | Cloudflare Access JWT | Auto-creates user profile in `profiles` table on first login | `cloudflareAuthService.authenticateWithCloudflare()` |
| `flowise-chat` | POST `/functions/v1/flowise-chat` | Supabase JWT | Proxies requests to external Flowise AI API; stores conversation history in sessionStorage (client-side) | `useFlowiseChat()` hook; `ToniGuide` component |

## Auth Context

### cloudflare-auth Function

**How it accesses user context:**

1. **Cloudflare Access JWT Header:** The function extracts the `Cf-Access-Jwt-Assertion` header from the HTTP request
2. **JWT Decoding:** Base64-decodes the JWT payload to retrieve user claims (email, name)
3. **Trust Model:** The JWT is trusted because it can only be set by Cloudflare Access at the edge
4. **Database Access:** Uses `Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')` to create a Supabase client with service role privileges (bypasses RLS)

**Key Code Snippet:**
```typescript
const cfJwt = req.headers.get('Cf-Access-Jwt-Assertion')
const base64Payload = cfJwt.split('.')[1]
const decodedPayload = atob(base64Payload)
const payload = JSON.parse(decodedPayload) // {email, name, sub, iat, exp}
```

### flowise-chat Function

**How it accesses user context:**

1. **Supabase JWT (Optional):** The function can receive a Supabase JWT token in the Authorization header for user identification (currently optional in implementation)
2. **No User-Specific Data:** The function is stateless and does not store user information
3. **Stateless Proxy:** Acts as a secure proxy to the Flowise API; user session management is handled by Flowise directly
4. **Conversation Context:** Sessions are identified by Flowise `sessionId` (passed by client)

**Key Code Snippet:**
```typescript
// JWT not explicitly extracted in current implementation
// Function is open to authenticated users via CORS
const flowiseResponse = await fetch(FLOWISE_API_URL, {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${FLOWISE_API_KEY}` // Server-side API key, hidden from client
  }
})
```

## Error Handling

### Standard Patterns

All functions follow a consistent error handling pattern:

**1. Input Validation:**
- Returns 400 (Bad Request) if required fields are missing
- Validates JWT format before processing
- Example: `flowise-chat` checks if `question` is provided

**2. Configuration Errors:**
- Returns 500 (Internal Server Error) if environment variables are missing
- Both functions check for required secrets at runtime
- Example: Missing `FLOWISE_API_KEY` throws error

**3. Database Errors:**
- Returns 500 if database operations fail
- Logs error details for debugging
- Distinguishes between "not found" (PGRST116) and actual errors

**4. External API Errors:**
- Returns 500 if external API (Flowise) fails
- Logs response status and body
- Re-throws with descriptive error message

**5. Unexpected Errors:**
- Wrapped in try/catch at function root
- Returns 500 with error details
- Logs full stack trace for debugging

**Error Response Format:**
```json
{
  "error": "Error type or HTTP status message",
  "message": "Human-readable description",
  "details": "Optional stack trace or additional info"
}
```

**Example from cloudflare-auth:**
```typescript
if (!cfJwt) {
  return new Response(
    JSON.stringify({
      error: 'No Cloudflare Access JWT found',
      message: 'User must be authenticated via Cloudflare Access'
    }),
    { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  )
}
```

## Environment Variables

### Required for Deployment

**Set via `supabase secrets set KEY=VALUE`:**

#### cloudflare-auth Function
- None required (uses default Supabase environment variables automatically)

**Automatically Available (Supabase-provided):**
- `SUPABASE_URL` - Supabase project URL
- `SUPABASE_SERVICE_ROLE_KEY` - Service role key for database access (auto-provided by Supabase)

#### flowise-chat Function
- `FLOWISE_API_KEY` - Authentication token for Flowise API (required)
  - Type: Bearer token
  - Example: `6Zl15PLH5lM0I2vHt54ywJdJIS1KFNBD6H51MBgo6g0`
  - Set with: `supabase secrets set FLOWISE_API_KEY=your-key`

- `FLOWISE_API_URL` - Base URL of Flowise instance (optional with default)
  - Default: `https://your-flowise-instance.com/api/v1/prediction`
  - Set with: `supabase secrets set FLOWISE_API_URL=https://your-instance.com/api/v1/prediction`

- `FLOWISE_CHATFLOW_ID` - Default chatflow ID (optional with default)
  - Default: Empty string (must be specified per request)
  - Set with: `supabase secrets set FLOWISE_CHATFLOW_ID=your-chatflow-id`

### Frontend Environment Variables

Required in `.env`:
```bash
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_publishable_key
```

### Local Development

Create `supabase/functions/.env.local` for local testing:
```bash
FLOWISE_API_KEY=your-test-key
FLOWISE_API_URL=https://your-flowise-instance.com/api/v1/prediction
FLOWISE_CHATFLOW_ID=your-test-chatflow-id
```

Note: Cloudflare Auth is disabled in development (returns null, falls back to traditional Supabase auth).

## Deployment Notes

### Prerequisites

1. **Install Supabase CLI:**
   ```bash
   npm install -g supabase
   ```

2. **Authenticate:**
   ```bash
   supabase login
   ```

3. **Link Project:**
   ```bash
   supabase link --project-ref [your-project-ref]
   ```

### Deploying Functions

**Deploy all functions:**
```bash
supabase functions deploy
```

**Deploy specific function:**
```bash
supabase functions deploy cloudflare-auth
supabase functions deploy flowise-chat
```

### Setting Secrets

**Before or after deployment:**
```bash
# For flowise-chat
supabase secrets set FLOWISE_API_KEY=your-api-key
supabase secrets set FLOWISE_API_URL=https://your-instance.com/api/v1/prediction
supabase secrets set FLOWISE_CHATFLOW_ID=your-chatflow-id

# Verify secrets are set
supabase secrets list
```

### Local Development

**Start Supabase locally:**
```bash
supabase start
```

**Serve functions locally:**
```bash
supabase functions serve
```

**Test with curl:**
```bash
# flowise-chat (requires valid JWT in Authorization header)
curl -X POST \
  http://localhost:54321/functions/v1/flowise-chat \
  -H "Authorization: Bearer [your-anon-key]" \
  -H "Content-Type: application/json" \
  -d '{"question": "Hello"}'

# cloudflare-auth (only works in production with actual Cloudflare JWT)
curl -X POST \
  http://localhost:54321/functions/v1/cloudflare-auth \
  -H "Cf-Access-Jwt-Assertion: [cloudflare-jwt]" \
  -H "Content-Type: application/json"
```

### Monitoring & Debugging

**View function logs:**
```bash
supabase functions logs cloudflare-auth
supabase functions logs flowise-chat
```

**Common Issues:**

| Issue | Cause | Solution |
|-------|-------|----------|
| 404 Not Found | Function not deployed | Run `supabase functions deploy` |
| 401 Unauthorized | Missing/invalid JWT | Ensure JWT is in request headers |
| 500 Missing secrets | Environment variables not set | Run `supabase secrets set KEY=VALUE` |
| CORS errors | Origin not allowed | Check `corsHeaders` in function |
| External API timeout | Flowise instance unreachable | Verify Flowise URL and API key are correct |

### Post-Deployment Checklist

- [ ] Verify secrets are set: `supabase secrets list`
- [ ] Test endpoint with valid request (curl or API client)
- [ ] Check logs for errors: `supabase functions logs [function-name]`
- [ ] Verify CORS headers allow your frontend domain
- [ ] For cloudflare-auth: Test with actual Cloudflare Access JWT in production
- [ ] For flowise-chat: Verify Flowise API is accessible and chatflow ID exists

### Version Control

Edge functions are stored in version control at `supabase/functions/`. Each function:
- Has its own directory: `supabase/functions/[function-name]/`
- Contains `index.ts` with the function implementation
- Is deployed automatically when pushing changes

No credentials should be committed. All secrets are managed via `supabase secrets` CLI.
