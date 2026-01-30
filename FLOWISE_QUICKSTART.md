# Flowise Integration - Quick Start

## What Was Created

A complete Supabase Edge Function integration for Flowise AI chat:

```
✅ supabase/functions/flowise-chat/index.ts - Edge function (server-side proxy)
✅ src/hooks/useFlowiseChat.ts - React hook (frontend interface)
✅ src/components/FlowiseChatExample.tsx - Example component
✅ scripts/deploy-flowise.sh - Automated deployment script
✅ docs/FLOWISE_INTEGRATION.md - Complete documentation
✅ supabase/functions/README.md - Function-specific guide
```

## Deploy in 3 Steps

### Step 1: Get Flowise Information

You need:
1. **Flowise API URL** - Your Flowise instance endpoint
2. **Flowise Chatflow ID** - ID of the chatflow to use
3. **API Key** - Already in `.env` as `FLOWISE_KEY`

### Step 2: Run Deployment Script

```bash
./scripts/deploy-flowise.sh
```

The script will:
- Check prerequisites
- Prompt for Flowise URL and Chatflow ID
- Set Supabase secrets
- Deploy the edge function
- Run a test request

### Step 3: Use in Your App

```typescript
import { useFlowiseChat } from '@/hooks/useFlowiseChat';

function MyComponent() {
  const { sendMessage, isLoading, error } = useFlowiseChat();

  const handleChat = async () => {
    const response = await sendMessage('Your question here');
    console.log(response?.text);
  };

  return <button onClick={handleChat}>Chat</button>;
}
```

## Manual Deployment (Alternative)

If you prefer manual setup:

```bash
# 1. Install Supabase CLI
npm install -g supabase

# 2. Login and link project
supabase login
supabase link --project-ref jnszduurxoburrfuzrlg

# 3. Set secrets
supabase secrets set FLOWISE_API_KEY="6Zl15PLH5lM0I2vHt54ywJdJIS1KFNBD6H51MBgo6g0"
supabase secrets set FLOWISE_API_URL="https://your-flowise.com/api/v1/prediction"
supabase secrets set FLOWISE_CHATFLOW_ID="your-chatflow-id"

# 4. Deploy
supabase functions deploy flowise-chat

# 5. Test
curl -X POST \
  https://jnszduurxoburrfuzrlg.supabase.co/functions/v1/flowise-chat \
  -H "Authorization: Bearer sb_publishable_dF1sk_LvZbPzmDK8hN4EJQ_k875bovR" \
  -H "Content-Type: application/json" \
  -d '{"question": "Test message"}'
```

## Architecture

```
React App
    ↓ (authenticated request)
Supabase Edge Function
    ↓ (with API key)
Flowise API
    ↓
AI Response
```

**Benefits:**
- 🔒 API key never exposed to frontend
- 🔐 Only authenticated users can access
- 💬 Supports multi-turn conversations
- 📊 Server-side logging and monitoring

## Testing

See the example component:

```bash
# Add to a page for testing
import { FlowiseChatExample } from '@/components/FlowiseChatExample';

// In your page:
<FlowiseChatExample />
```

## Monitoring

```bash
# View function logs
supabase functions logs flowise-chat

# List secrets
supabase secrets list
```

## Troubleshooting

| Issue | Solution |
|-------|----------|
| "FLOWISE_API_KEY not configured" | Run: `supabase secrets set FLOWISE_API_KEY="..."` |
| 401 Unauthorized | Check API key is valid in Flowise |
| 404 Not Found | Verify chatflow ID exists |
| CORS errors | Check user is authenticated |

## Full Documentation

See `docs/FLOWISE_INTEGRATION.md` for complete details.

## Environment Variables

Your `.env` already contains:
```
FLOWISE_KEY=6Zl15PLH5lM0I2vHt54ywJdJIS1KFNBD6H51MBgo6g0
```

This needs to be copied to Supabase secrets (done by deployment script).

## Next Steps

1. Run `./scripts/deploy-flowise.sh`
2. Get your Flowise URL and Chatflow ID
3. Test with `FlowiseChatExample` component
4. Integrate into your ToniGuide or other features

## Support

- Edge Functions: https://supabase.com/docs/guides/functions
- Flowise API: https://docs.flowiseai.com/api-reference
- Project Docs: `docs/FLOWISE_INTEGRATION.md`
