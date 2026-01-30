# Supabase Edge Functions

This directory contains Supabase Edge Functions for the THH platform.

## Available Functions

### flowise-chat

Proxies chat requests to the Flowise API for AI-powered conversations.

**Endpoint:** `https://[your-project-ref].supabase.co/functions/v1/flowise-chat`

**Authentication:** Requires valid Supabase JWT token

**Request Body:**
```json
{
  "question": "What resources are available for finding housing?",
  "chatflowId": "optional-chatflow-id",
  "sessionId": "optional-session-id-for-conversation-continuity",
  "overrideConfig": {
    "optional": "configuration-overrides"
  }
}
```

**Response:**
```json
{
  "text": "AI response text",
  "chatId": "unique-chat-identifier",
  "sessionId": "session-identifier-for-follow-ups"
}
```

## Deployment

### Prerequisites

1. Install Supabase CLI:
   ```bash
   npm install -g supabase
   ```

2. Login to Supabase:
   ```bash
   supabase login
   ```

3. Link to your project:
   ```bash
   supabase link --project-ref [your-project-ref]
   ```

### Set Environment Secrets

Before deploying, set the required secrets in your Supabase project:

```bash
# Set Flowise API Key
supabase secrets set FLOWISE_API_KEY=6Zl15PLH5lM0I2vHt54ywJdJIS1KFNBD6H51MBgo6g0

# Set Flowise API URL (replace with your actual Flowise instance URL)
supabase secrets set FLOWISE_API_URL=https://your-flowise-instance.com/api/v1/prediction

# Set default Chatflow ID (optional, can be overridden in requests)
supabase secrets set FLOWISE_CHATFLOW_ID=your-default-chatflow-id
```

### Deploy Functions

Deploy all functions:
```bash
supabase functions deploy
```

Deploy a specific function:
```bash
supabase functions deploy flowise-chat
```

### Verify Secrets

List all secrets:
```bash
supabase secrets list
```

## Local Development

### Start Supabase locally:
```bash
supabase start
```

### Serve functions locally:
```bash
supabase functions serve flowise-chat
```

### Set local environment variables:

Create `.env.local` in the function directory:
```bash
FLOWISE_API_KEY=6Zl15PLH5lM0I2vHt54ywJdJIS1KFNBD6H51MBgo6g0
FLOWISE_API_URL=https://your-flowise-instance.com/api/v1/prediction
FLOWISE_CHATFLOW_ID=your-default-chatflow-id
```

### Test locally:
```bash
curl -X POST \
  http://localhost:54321/functions/v1/flowise-chat \
  -H "Authorization: Bearer [your-anon-key]" \
  -H "Content-Type: application/json" \
  -d '{"question": "Hello, how can you help me?"}'
```

## Usage in Frontend

### Basic Usage:

```typescript
import { useFlowiseChat } from '@/hooks/useFlowiseChat';

function ChatComponent() {
  const { sendMessage, isLoading, error } = useFlowiseChat();

  const handleSendMessage = async () => {
    const response = await sendMessage('What resources are available?');

    if (response) {
      console.log('AI Response:', response.text);
    }
  };

  return (
    <div>
      {isLoading && <p>Sending message...</p>}
      {error && <p>Error: {error}</p>}
      <button onClick={handleSendMessage}>Send Message</button>
    </div>
  );
}
```

### With Session Management:

```typescript
import { useFlowiseChat } from '@/hooks/useFlowiseChat';
import { useState } from 'react';

function ConversationComponent() {
  const { sendMessage, isLoading } = useFlowiseChat();
  const [sessionId, setSessionId] = useState<string | null>(null);

  const handleSendMessage = async (question: string) => {
    const response = await sendMessage(question, {
      sessionId: sessionId || undefined,
      chatflowId: 'your-chatflow-id' // optional
    });

    if (response?.sessionId && !sessionId) {
      setSessionId(response.sessionId);
    }

    return response;
  };

  // Rest of component...
}
```

## Security Notes

1. **JWT Verification:** The `flowise-chat` function has `verify_jwt = true`, meaning it requires authenticated users
2. **API Key Protection:** The Flowise API key is stored as a Supabase secret and never exposed to the client
3. **CORS:** Configured to allow requests from your frontend (adjust if needed for production)

## Troubleshooting

### View function logs:
```bash
supabase functions logs flowise-chat
```

### Common Issues:

1. **"FLOWISE_API_KEY is not configured"**
   - Run: `supabase secrets set FLOWISE_API_KEY=your-key`

2. **CORS errors**
   - Check that `corsHeaders` in the function includes your frontend domain

3. **401 Unauthorized**
   - Ensure you're passing a valid Supabase auth token in the Authorization header

4. **Flowise API errors**
   - Verify your Flowise instance is accessible
   - Check that the chatflow ID exists in your Flowise instance
   - Verify the API key has proper permissions
