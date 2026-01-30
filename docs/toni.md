# Toni AI Guide Documentation

**Version:** 1.0
**Last Updated:** 2026-01-26

---

## Table of Contents
1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Quick Start](#quick-start)
4. [Configuration](#configuration)
5. [Context Intelligence](#context-intelligence)
6. [Streaming Responses](#streaming-responses)
7. [Flowise Integration](#flowise-integration)
8. [Troubleshooting](#troubleshooting)
9. [File Locations](#file-locations)

---

## Overview

Toni AI is the platform's intelligent assistant powered by Flowise AI. It provides context-aware guidance to users about lessons, tasks, and their learning journey.

**Key Capabilities:**
- Answer questions about specific tasks and lessons
- Provide personalized guidance based on user progress
- Stream responses in real-time (like ChatGPT)
- Maintain conversation context across multiple messages
- Detect when users reference specific task/lesson IDs (e.g., "help with 2.1")

**Security:**
- Flowise API key never exposed to client
- Only authenticated users can access chat
- Server-side proxy via Supabase Edge Function

**Limitations:**
- No external data access (only knows lesson/task content)
- Cannot modify database or user state
- No RAG (Retrieval Augmented Generation) currently enabled

---

## Architecture

```
┌─────────────────┐
│  React Frontend │
│  (ToniGuide)    │
│  - User types   │
│  - Sees stream  │
└────────┬────────┘
         │ POST /functions/v1/flowise-chat
         │ { question, sessionId, streaming: true }
         ▼
┌─────────────────────────┐
│  Supabase Edge Function │
│  (flowise-chat)         │
│  - JWT Authentication   │
│  - API Key Protection   │
│  - Stream passthrough   │
└────────┬────────────────┘
         │ POST /api/v1/prediction
         │ { question, chatflowId, sessionId, streaming }
         ▼
┌─────────────────┐
│  Flowise API    │
│  (External)     │
│  - LLM inference│
│  - SSE stream   │
└─────────────────┘
```

### Data Flow

1. **User Question** → ToniGuide component
2. **Context Building** → Detects task/lesson IDs, builds contextual question
3. **Edge Function** → Authenticates user, protects API key
4. **Flowise** → Processes question, streams response
5. **SSE Stream** → Real-time tokens sent back to client
6. **UI Update** → Progressive text rendering

---

## Quick Start

### Prerequisites

1. **Supabase Project** - Active project (already configured)
2. **Flowise Instance** - Running Flowise instance with API access
3. **Flowise API Key** - From Flowise dashboard
4. **Chatflow ID** - ID of the chatflow to use

### Step 1: Set Supabase Secrets

```bash
# Login to Supabase CLI
supabase login

# Link to your project
supabase link --project-ref jnszduurxoburrfuzrlg

# Set secrets
supabase secrets set FLOWISE_API_KEY="YOUR_API_KEY"
supabase secrets set FLOWISE_API_URL="https://your-flowise-instance.com/api/v1/prediction"
supabase secrets set FLOWISE_CHATFLOW_ID="your-chatflow-id"
```

**Finding Your Chatflow ID:**
1. Log in to Flowise dashboard
2. Navigate to your chatflow
3. ID is in URL: `https://your-flowise.com/chatflows/[CHATFLOW-ID]`

**Finding Your API Key:**
1. In Flowise, go to Settings → API Keys
2. Create new key or copy existing one

### Step 2: Deploy Edge Function

```bash
# Deploy the flowise-chat function
supabase functions deploy flowise-chat
```

After deployment, you'll see:
```
Deployed Function flowise-chat: https://jnszduurxoburrfuzrlg.supabase.co/functions/v1/flowise-chat
```

### Step 3: Test Deployment

```bash
# Get your anon key from .env (VITE_SUPABASE_ANON_KEY)
curl -X POST \
  https://jnszduurxoburrfuzrlg.supabase.co/functions/v1/flowise-chat \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{"question": "Hello, how can you help me?"}'
```

Expected response:
```json
{
  "text": "AI response from Flowise",
  "chatId": "unique-chat-id",
  "sessionId": "session-id-for-continuity"
}
```

---

## Configuration

### Edge Function Environment Variables

Set these in Supabase:

| Variable | Required | Description |
|----------|----------|-------------|
| `FLOWISE_API_KEY` | Yes | Your Flowise API key |
| `FLOWISE_API_URL` | Yes | Flowise API endpoint URL |
| `FLOWISE_CHATFLOW_ID` | No | Default chatflow ID (can be overridden in requests) |

### Request Options

When calling the edge function, you can pass:

```typescript
interface FlowiseChatRequest {
  question: string;              // Required: User's question
  sessionId?: string;            // Optional: For conversation continuity
  streaming?: boolean;           // Optional: Enable streaming (default true)
  chatflowId?: string;           // Optional: Override default chatflow
  overrideConfig?: Record<string, any>; // Flowise-specific config
}
```

### CORS Configuration

The edge function allows requests from any origin by default:

```typescript
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}
```

**For production**, consider restricting to your domain:
```typescript
const corsHeaders = {
  'Access-Control-Allow-Origin': 'https://your-domain.com',
  // ...
}
```

---

## Context Intelligence

### Smart Task/Lesson Detection

Toni automatically detects when users reference specific tasks or lessons:

**Detected Patterns:**
- `2.1`
- `task 2.1`
- `lesson 1.2`
- `I need help with 2.1`
- `what is 2.1`

**Regex Pattern:**
```typescript
const taskLessonMatch = messageToSend.match(/(?:task|lesson)?\s*(\d+\.\d+)/i);
```

### Context Building

When a task/lesson ID is detected, Toni receives comprehensive context:

**Example - User asks: "I need help with 2.1"**

**Context Sent to AI:**
```
The user's name is John. They are currently on Level 1: Phase 1: Foundation.
The user is asking about Task 2.1: "Define Your Why".
Task description: "Write a clear statement explaining why you want to operate transitional housing. This will guide your decisions and help you stay focused during challenges."
Task status: not yet completed.

User question: I need help with 2.1
```

**What AI Knows:**
- ✅ Task title and full description
- ✅ Task completion status
- ✅ User's current level and progress
- ✅ Can provide specific, actionable guidance

### General Context (No Specific Task)

When no task ID is detected:

```typescript
const context = {
  userName: user.full_name,
  currentLevel: currentLevel?.title,
  nextTask: nextTask?.title,
  nextLesson: nextLesson?.title,
  allTasks: allTasks.map(t => ({
    id: t.id,
    title: t.title,
    description: t.description,
    completed: t.isCompleted
  })),
  allLessons: allLessons.map(l => ({
    id: l.id,
    title: l.title,
    description: l.description,
    completed: l.isCompleted
  }))
};
```

### Debug Logging

To see what context is sent to AI:

1. Open browser DevTools (F12)
2. Go to Console tab
3. Ask Toni a question
4. Look for: `📤 Sending to Toni AI:`
5. Expand the object to see full context

**Example Output:**
```javascript
📤 Sending to Toni AI: {
  userQuestion: "I need help with 2.1",
  contextSent: [
    "The user's name is John.",
    "They are currently on Level 1: Phase 1: Foundation.",
    "The user is asking about Task 2.1: 'Define Your Why'.",
    "Task description: 'Write a clear statement...'"
  ],
  fullQuestion: "The user's name is John... User question: I need help with 2.1"
}
```

---

## Streaming Responses

### How Streaming Works

Toni streams responses in real-time using Server-Sent Events (SSE):

```
User: "Help with task 2.1"
Toni: "Task "          ← appears immediately
      "Task 2.1 "      ← builds word by word
      "Task 2.1 'Define " ← streams in real-time
      ...
```

### SSE Format

Flowise streams data in SSE format:

```
data: {"token": "Task ", "sessionId": "abc123"}

data: {"token": "2.1 "}

data: {"token": "'Define "}

data: [DONE]
```

Each `data:` line contains:
- `token` or `chunk`: The text to append
- `sessionId`: Conversation ID (sent once)

### Frontend Implementation

```typescript
// Enable streaming in request
const response = await fetch('/functions/v1/flowise-chat', {
  method: 'POST',
  body: JSON.stringify({
    question: contextualQuestion,
    sessionId: sessionId || undefined,
    streaming: true, // ← Enable streaming
  })
});

// Read stream
const reader = response.body.getReader();
const decoder = new TextDecoder();

while (true) {
  const { done, value } = await reader.read();
  if (done) break;

  // Parse Server-Sent Events
  const chunk = decoder.decode(value);
  // Extract content and update message
  assistantContent += content;

  // Update UI progressively
  setMessages(prev => {
    const last = prev[prev.length - 1];
    last.content = assistantContent;
    return [...prev];
  });
}
```

### Stop Button

The stop button aborts the stream mid-generation:

```typescript
const abortController = new AbortController();

// Pass signal to fetch
fetch(url, { signal: abortController.signal });

// Stop button click
abortController.abort();
```

### Benefits

**User Experience:**
1. **Immediate Feedback** - Response starts instantly (~200-500ms vs 3-5s)
2. **Reduced Perceived Wait** - See progress vs staring at spinner
3. **Natural Feel** - Like talking to a person
4. **Stop Control** - Can stop long responses

**Technical:**
1. **Industry Standard** - ChatGPT, Claude all stream
2. **Same Backend** - Flowise already supported it
3. **Backward Compatible** - Edge function supports both streaming and non-streaming
4. **Efficient** - Client gets data as soon as available

---

## Flowise Integration

### Edge Function (`flowise-chat`)

**Location:** `supabase/functions/flowise-chat/index.ts`

**Request Handler:**
```typescript
Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Verify authentication
    const authHeader = req.headers.get('Authorization')!
    const token = authHeader.replace('Bearer ', '')
    const { data: { user } } = await supabaseClient.auth.getUser(token)

    if (!user) {
      throw new Error('Unauthorized')
    }

    // Parse request
    const { question, sessionId, streaming = true, chatflowId } = await req.json()

    // Call Flowise API
    const flowiseResponse = await fetch(FLOWISE_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${FLOWISE_API_KEY}`
      },
      body: JSON.stringify({
        question,
        chatflowId: chatflowId || FLOWISE_CHATFLOW_ID,
        streaming,
        sessionId
      })
    })

    // Stream response if requested
    if (streaming && flowiseResponse.body) {
      return new Response(flowiseResponse.body, {
        headers: {
          ...corsHeaders,
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          'Connection': 'keep-alive',
        }
      })
    }

    // Otherwise return JSON
    const data = await flowiseResponse.json()
    return new Response(JSON.stringify(data), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })

  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  }
})
```

### Frontend Component (`ToniGuide.tsx`)

**Location:** `src/components/ToniGuide.tsx`

**Key Features:**
- Slide-out panel from right side
- Message history with user/assistant avatars
- Streaming response rendering
- Stop button during generation
- Session continuity across messages
- Context-aware question building
- Auto-scroll to latest message

**Message Sending:**
```typescript
const handleSend = async () => {
  // Build contextual question
  const contextualQuestion = buildContextualQuestion(messageToSend);

  // Send to edge function
  const response = await fetch(
    `${supabase.supabaseUrl}/functions/v1/flowise-chat`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${session.access_token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        question: contextualQuestion,
        sessionId: sessionId || undefined,
        streaming: true,
      }),
      signal: abortController.signal,
    }
  );

  // Read stream and update UI
  // ...
};
```

---

## Troubleshooting

### "FLOWISE_API_KEY is not configured"

**Solution:**
```bash
supabase secrets set FLOWISE_API_KEY="your-key-here"
supabase functions deploy flowise-chat
```

### "Flowise API error: 401"

**Causes:**
- Invalid API key
- API key not set in Supabase secrets
- API key expired

**Solution:**
1. Verify key in Flowise dashboard
2. Reset Supabase secret
3. Redeploy function

### "Flowise API error: 404"

**Causes:**
- Invalid chatflow ID
- Chatflow doesn't exist
- Wrong API URL

**Solution:**
1. Verify chatflow ID in Flowise
2. Check API URL format
3. Ensure chatflow is published

### CORS Errors

**Symptoms:**
```
Access to fetch at '...' from origin '...' has been blocked by CORS policy
```

**Solution:**
1. Check `corsHeaders` in edge function
2. Ensure preflight (OPTIONS) requests are handled
3. Verify frontend is using correct headers

### No Response / Timeout

**Causes:**
- Flowise instance unreachable
- Network issues
- Large response taking too long

**Solution:**
1. Test Flowise API directly with curl
2. Check Flowise instance health
3. Review edge function logs:
   ```bash
   supabase functions logs flowise-chat
   ```

### Generic Responses (Context Not Working)

**Debug Steps:**
1. Open DevTools Console (F12)
2. Ask Toni a question about a specific task
3. Check console for `📤 Sending to Toni AI:`
4. Verify context includes task description

**Common Issues:**
- Task ID format wrong (e.g., "2-1" vs "2.1")
- Task doesn't exist in current level
- User on wrong level

---

## File Locations

### Edge Function
- `supabase/functions/flowise-chat/index.ts` - Main edge function
- `supabase/functions/README.md` - Deployment guide

### Frontend
- `src/components/ToniGuide.tsx` - Main Toni component
- `src/hooks/useFlowiseChat.ts` - React hook for Flowise API (if using hook pattern)

### Documentation
- `docs/toni.md` - This file
- `docs/edge-functions.md` - Edge function registry

---

## Monitoring & Debugging

### View Function Logs

```bash
supabase functions logs flowise-chat
```

### Common Log Messages

**Success:**
```
Sending request to Flowise: { url: '...', chatflowId: '...', hasSessionId: true }
Flowise response received successfully
```

**Error:**
```
Flowise API error: { status: 401, statusText: 'Unauthorized', body: '...' }
Error in flowise-chat function: ...
```

### Testing Locally

1. **Start Supabase locally:**
   ```bash
   supabase start
   ```

2. **Create `.env.local` in `supabase/functions/flowise-chat/`:**
   ```
   FLOWISE_API_KEY=your_key
   FLOWISE_API_URL=https://your-flowise.com/api/v1/prediction
   FLOWISE_CHATFLOW_ID=your_chatflow_id
   ```

3. **Serve function locally:**
   ```bash
   supabase functions serve flowise-chat
   ```

4. **Test with curl:**
   ```bash
   curl -X POST http://localhost:54321/functions/v1/flowise-chat \
     -H "Authorization: Bearer your-local-anon-key" \
     -H "Content-Type: application/json" \
     -d '{"question": "Test message"}'
   ```

---

**End of Documentation**
