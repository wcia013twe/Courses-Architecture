# Toni AI Debugging Guide

## Overview

I've added comprehensive debugging to both the frontend (ToniGuide component) and backend (Flowise edge function) to help diagnose why Toni AI is giving generic responses.

## What Was Added

### Frontend Debugging (ToniGuide.tsx)
- Logs when a message is sent
- Logs the request payload (question, sessionId, streaming)
- Logs the current sessionId being used
- Logs the API URL being called
- Logs the response status
- Logs the full response data from Flowise
- Logs the extracted content
- Logs when sessionId is stored
- Logs errors and request completion

### Backend Debugging (flowise-chat edge function)
- Logs incoming requests with all parameters
- Logs Flowise configuration (API URL, chatflow ID, whether API key exists)
- Logs the payload being sent to Flowise
- Logs Flowise's response status
- Logs the full response data from Flowise

## How to Use

### Step 1: Open the App in Development
1. The dev server is running at: http://localhost:8081/
2. Open this URL in your browser
3. Open the browser console (F12 → Console tab)

### Step 2: Login and Access Toni AI
1. Login to the app
2. Click the Toni AI button (avatar in bottom right)
3. Send a message

### Step 3: Review Console Logs

**Frontend logs** will appear in your browser console with the prefix:
```
🤖 [Toni Debug]
```

**Backend logs** can be viewed with:
```bash
supabase functions logs flowise-chat --tail
```

These will show with the prefix:
```
🔵 [Flowise Debug]
```

## What to Look For

### 1. Check if sessionId is persisting
Look for logs like:
```
🤖 [Toni Debug] Current sessionId: abc123...
🤖 [Toni Debug] Storing new sessionId: abc123...
```

If the sessionId changes on every message, sessions aren't persisting.

### 2. Check what Flowise is receiving
In the backend logs:
```
🔵 [Flowise Debug] Payload to Flowise: {
  question: "your question",
  chatflowId: "...",
  sessionId: "...",
  streaming: false
}
```

### 3. Check what Flowise is returning
Look for:
```
🔵 [Flowise Debug] Flowise response data: {
  text: "Hi. How can I support you...",
  sessionId: "...",
  ...
}
```

If the `text` field is always the same generic response, the issue is in your Flowise chatflow configuration.

### 4. Check for errors
Look for any red error logs in either console.

## Common Issues and Solutions

### Issue 1: Same Generic Response Every Time
**Symptoms:**
- Flowise always returns "Hi. How can I support you in moving your mission forward?"
- SessionId is present but response doesn't change

**Solution:**
This means your Flowise chatflow needs configuration:
1. Login to your Flowise dashboard
2. Open the chatflow with ID from the logs
3. Ensure it has:
   - A memory component (like Buffer Memory or Conversation Memory)
   - A knowledge base or vector store with your content
   - The memory is connected to the LLM node

### Issue 2: No SessionId in Logs
**Symptoms:**
- Logs show `sessionId: undefined` or `sessionId: null`

**Solution:**
Flowise isn't returning a sessionId. Check:
1. Your Flowise chatflow has memory enabled
2. The API is configured to return sessionId in responses

### Issue 3: Context Not Being Sent
**Symptoms:**
- Logs show minimal payload, just `{question: "...", streaming: false}`

**Current State:**
User context is **intentionally disabled** for faster responses (line 150-191 in ToniGuide.tsx).

**To Re-enable:**
Uncomment lines 150-189 to send user progress, level info, and motivation to Flowise.

### Issue 4: API Errors
**Symptoms:**
- Console shows errors with status codes (401, 404, 500)

**401 Unauthorized:**
- Check FLOWISE_API_KEY secret: `supabase secrets list`
- Verify the key is valid in your Flowise dashboard

**404 Not Found:**
- Check FLOWISE_CHATFLOW_ID secret
- Verify this chatflow exists in Flowise

**500 Internal Server Error:**
- Check edge function logs: `supabase functions logs flowise-chat`
- Look for detailed error messages

## Testing Different Scenarios

### Test 1: Fresh Conversation
1. Clear localStorage: `localStorage.removeItem('toni-conversation')`
2. Click "Clear" in Toni panel
3. Send a message
4. Check if sessionId is created

### Test 2: Continuing Conversation
1. Send a message
2. Note the sessionId from logs
3. Send another message
4. Verify the same sessionId is being used

### Test 3: Edge Function Direct Test
```bash
curl -X POST https://jnszduurxoburrfuzrlg.supabase.co/functions/v1/flowise-chat \
  -H 'Content-Type: application/json' \
  -d '{"question": "What is transitional housing?", "streaming": false}'
```

## Next Steps Based on Findings

After reviewing the logs, you'll likely find one of these root causes:

**1. Flowise chatflow not configured with memory**
→ Configure memory in Flowise dashboard

**2. Flowise doesn't have your knowledge base**
→ Add documents/vector store to Flowise with transitional housing content

**3. SessionId not being used by Flowise**
→ Ensure memory component is connected in chatflow

**4. Frontend/backend communication issues**
→ Check API keys and environment variables

## Viewing Real-time Logs

### Browser Console
- F12 → Console tab
- Filter by "Toni Debug" to see only Toni-related logs

### Edge Function Logs
```bash
# View recent logs
supabase functions logs flowise-chat

# Follow logs in real-time
supabase functions logs flowise-chat --tail

# Filter by error
supabase functions logs flowise-chat | grep "Error"
```

## Cleanup

When debugging is complete, you can remove the debug logs by searching for:
- `console.log('🤖 [Toni Debug]` in ToniGuide.tsx
- `console.log('🔵 [Flowise Debug]` in flowise-chat/index.ts

Or keep them for ongoing monitoring in development.

## Contact Points

If you need to modify the behavior:

**Frontend (React):**
- `/src/components/ToniGuide.tsx` - Main Toni chat component
- Line 134-263: `handleSend` function with all the logic

**Backend (Edge Function):**
- `/supabase/functions/flowise-chat/index.ts` - Proxy to Flowise
- Line 24-113: Main request handler

**Configuration:**
- Supabase secrets: `supabase secrets list`
- Environment variables: `.env` file (local only, not committed)
