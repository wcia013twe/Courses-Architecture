# Toni AI: RAG + Voice Integration - Technical Design Document

**Date:** 2026-01-24
**Status:** Design Phase
**Author:** Claude Code + Client Team

---

## Executive Summary

This document outlines the technical design for implementing a production-grade AI assistant (Toni AI) that combines Retrieval Augmented Generation (RAG) with natural voice interaction for the Bsovereign platform.

### Core Objectives

1. **Brand Intelligence**: Toni dynamically retrieves relevant brand context from THH Brand Kit, policies, and program documentation
2. **Natural Voice**: Users interact with Toni through voice, hearing responses in a consistent, branded voice personality
3. **Scalability**: Architecture supports growing knowledge base without performance degradation
4. **Cost Efficiency**: Smart caching and model selection minimize API costs
5. **User Experience**: Sub-2-second response times for typical queries, natural conversational flow

### Key Capabilities

- Understands THH brand voice, values, and messaging guidelines
- Retrieves relevant context from uploaded documents (PDFs, markdown, policies)
- Responds with text and voice simultaneously
- Maintains conversation context across multiple turns
- Handles both typed and spoken user input
- Works within existing Supabase + React architecture

### Success Metrics

- Response relevance: >90% of responses use appropriate brand context
- Voice quality: ElevenLabs voice clarity rated >4/5 by users
- Performance: <2s for text response, <4s for voice response
- Cost: <$0.10 per conversation on average

---

## Technical Architecture

### System Components Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND LAYER                          │
│  - React UI (existing ToniGuide.tsx component)                  │
│  - Web Audio API (playback)                                     │
│  - Browser Speech-to-Text (optional voice input)               │
└────────────────────────┬────────────────────────────────────────┘
                         │ HTTPS/WebSocket
┌────────────────────────┴────────────────────────────────────────┐
│                    SUPABASE EDGE FUNCTIONS                      │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  toni-guide (main orchestrator)                          │  │
│  │  - Request validation & auth                             │  │
│  │  - RAG retrieval orchestration                           │  │
│  │  - LLM call with context                                 │  │
│  │  - Response streaming                                    │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  toni-voice (text-to-speech)                             │  │
│  │  - Receives text chunks                                  │  │
│  │  - Calls ElevenLabs API                                  │  │
│  │  - Streams audio back                                    │  │
│  └──────────────────────────────────────────────────────────┘  │
└────────────────────────┬────────────────────────────────────────┘
                         │
┌────────────────────────┴────────────────────────────────────────┐
│                      SUPABASE DATABASE                          │
│                                                                  │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  brand_documents (table)                                │   │
│  │  - id, title, content, file_path, doc_type, metadata   │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                  │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  document_embeddings (table) - pgvector enabled         │   │
│  │  - id, document_id, chunk_text, embedding (vector)      │   │
│  │  - chunk_index, metadata                                │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                  │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  conversation_history (table)                           │   │
│  │  - id, user_id, session_id, messages[], created_at     │   │
│  └─────────────────────────────────────────────────────────┘   │
└────────────────────────┬────────────────────────────────────────┘
                         │
┌────────────────────────┴────────────────────────────────────────┐
│                     EXTERNAL APIs                               │
│                                                                  │
│  OpenAI API          ElevenLabs API        OpenAI Embeddings   │
│  - GPT-4o            - Text-to-Speech      - text-embedding-3  │
│  - Chat completion   - Voice streaming     - Vector generation │
└─────────────────────────────────────────────────────────────────┘
```

### Data Flow: User Query to Voice Response

1. **User Input** → Frontend captures text (or transcribes voice)
2. **Request** → Frontend sends to `toni-guide` Edge Function
3. **Auth Check** → Validate Supabase session
4. **RAG Retrieval** →
   - Convert user query to embedding (OpenAI)
   - Vector similarity search in pgvector
   - Retrieve top 3-5 relevant chunks
5. **Context Assembly** → Combine user context + RAG results + system prompt
6. **LLM Call** → Send to OpenAI GPT-4o with streaming enabled
7. **Text Streaming** → Stream response chunks to frontend
8. **Voice Generation** → Simultaneously send text to `toni-voice` function
9. **Audio Streaming** → ElevenLabs converts text → audio, streams back
10. **Playback** → Frontend plays audio as it arrives

### Key Design Decisions

**Why pgvector?**
- Native PostgreSQL extension (already using Supabase PostgreSQL)
- No separate vector database needed
- ACID compliance for data integrity
- Mature, production-ready

**Why separate voice function?**
- Text response arrives faster than voice (better UX)
- User can read while voice generates
- Voice is optional (some users prefer text only)
- Easier to cache voice responses separately

**Why streaming for both text and audio?**
- Perceived performance improvement (users see progress immediately)
- Lower memory footprint
- Can cancel mid-response if needed

---

## RAG Implementation Details

### Document Processing Pipeline

**Step 1: Document Ingestion**
```
Brand Document (PDF/MD/TXT)
    ↓
Upload to Supabase Storage (bucket: 'brand-documents')
    ↓
Trigger: process_document RPC function
    ↓
Extract text content
    ↓
Store in brand_documents table
```

**Step 2: Text Chunking Strategy**
- **Chunk size**: 800 tokens (~600 words)
- **Overlap**: 100 tokens between chunks (prevents context loss at boundaries)
- **Chunking method**: Semantic chunking (respect paragraph/section boundaries)
- **Why this size?** Balances context richness vs. retrieval precision

**Step 3: Embedding Generation**
```
For each chunk:
    ↓
Send to OpenAI Embeddings API
    ↓
Model: text-embedding-3-small (1536 dimensions)
    ↓
Store vector in document_embeddings table
    ↓
Create HNSW index for fast similarity search
```

### Database Schema

```sql
-- Brand documents table
CREATE TABLE brand_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  file_path TEXT,
  doc_type TEXT, -- 'brand_kit', 'policy', 'faq', 'training'
  metadata JSONB DEFAULT '{}',
  uploaded_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Document embeddings with pgvector
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE document_embeddings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id UUID REFERENCES brand_documents(id) ON DELETE CASCADE,
  chunk_text TEXT NOT NULL,
  chunk_index INTEGER NOT NULL,
  embedding vector(1536), -- OpenAI embedding dimensions
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- HNSW index for fast similarity search
CREATE INDEX ON document_embeddings
USING hnsw (embedding vector_cosine_ops)
WITH (m = 16, ef_construction = 64);

-- Conversation history
CREATE TABLE conversation_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  session_id TEXT NOT NULL,
  role TEXT NOT NULL, -- 'user' or 'assistant'
  content TEXT NOT NULL,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_conversation_session ON conversation_history(session_id, created_at);
CREATE INDEX idx_conversation_user ON conversation_history(user_id, created_at);
```

### RAG Retrieval Logic

```typescript
async function retrieveRelevantContext(
  userQuery: string,
  topK: number = 5
): Promise<RetrievedChunk[]> {

  // 1. Generate query embedding
  const queryEmbedding = await generateEmbedding(userQuery);

  // 2. Vector similarity search
  const { data: chunks } = await supabase.rpc('search_documents', {
    query_embedding: queryEmbedding,
    match_count: topK,
    similarity_threshold: 0.7 // Only return chunks with >70% similarity
  });

  // 3. Re-rank results (optional but recommended)
  const reranked = rerankByRelevance(chunks, userQuery);

  return reranked;
}
```

### RPC Function for Vector Search

```sql
CREATE OR REPLACE FUNCTION search_documents(
  query_embedding vector(1536),
  match_count int DEFAULT 5,
  similarity_threshold float DEFAULT 0.7
)
RETURNS TABLE (
  id uuid,
  document_id uuid,
  chunk_text text,
  similarity float,
  doc_title text,
  doc_type text
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    de.id,
    de.document_id,
    de.chunk_text,
    1 - (de.embedding <=> query_embedding) AS similarity,
    bd.title AS doc_title,
    bd.doc_type
  FROM document_embeddings de
  JOIN brand_documents bd ON de.document_id = bd.id
  WHERE 1 - (de.embedding <=> query_embedding) > similarity_threshold
  ORDER BY de.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;
```

### Context Assembly Strategy

```typescript
function assemblePrompt(
  userMessage: string,
  userContext: ToniContext,
  retrievedChunks: RetrievedChunk[],
  conversationHistory: Message[]
): string {

  const systemPrompt = `You are Toni, an Operator Guide for Bsovereign...

BRAND CONTEXT (retrieved from knowledge base):
${retrievedChunks.map(chunk => `
From "${chunk.doc_title}" (${chunk.doc_type}):
${chunk.chunk_text}
`).join('\n\n')}

CURRENT USER CONTEXT:
${JSON.stringify(userContext, null, 2)}

CONVERSATION HISTORY:
${conversationHistory.slice(-6).map(m => `${m.role}: ${m.content}`).join('\n')}
`;

  return systemPrompt;
}
```

### Optimization Strategies

**1. Caching**
- Cache embeddings for common queries ("What should I do next?", "I'm stuck")
- Cache frequently accessed document chunks
- TTL: 24 hours for query cache, 7 days for document cache

**2. Hybrid Search (optional enhancement)**
- Combine vector similarity with keyword search
- Use PostgreSQL full-text search + pgvector
- Better results for specific terminology

**3. Metadata Filtering**
- Filter by doc_type before vector search (if user asks about specific topic)
- Example: "What's the policy on X?" → only search doc_type='policy'

**4. Chunk Re-ranking**
- After vector search, re-rank using cross-encoder model
- Or simple heuristic: prefer chunks from same document
- Improves coherence of retrieved context

---

## ElevenLabs Voice Integration

### Voice Architecture

**Design Philosophy:**
- Text response arrives first (fast feedback)
- Voice generation happens in parallel
- Users can read while listening
- Voice is enhancement, not blocker

### Voice Pipeline

```
LLM Text Response (streaming)
    ↓
Split into sentences
    ↓
Send each sentence to toni-voice Edge Function
    ↓
ElevenLabs Text-to-Speech API
    ↓
Audio chunks (MP3/PCM) stream back
    ↓
Frontend audio queue & playback
    ↓
User hears Toni's voice
```

### ElevenLabs API Integration

```typescript
// supabase/functions/toni-voice/index.ts

interface VoiceRequest {
  text: string;
  voice_id: string;
  stability?: number;
  similarity_boost?: number;
}

async function generateVoice(request: VoiceRequest) {
  const ELEVENLABS_API_KEY = Deno.env.get('ELEVENLABS_API_KEY');

  const response = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${request.voice_id}/stream`,
    {
      method: 'POST',
      headers: {
        'Accept': 'audio/mpeg',
        'xi-api-key': ELEVENLABS_API_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text: request.text,
        model_id: 'eleven_turbo_v2', // Fast, low latency
        voice_settings: {
          stability: request.stability || 0.5,
          similarity_boost: request.similarity_boost || 0.75,
          style: 0.0, // Neutral delivery
          use_speaker_boost: true
        }
      })
    }
  );

  // Stream audio back
  return new Response(response.body, {
    headers: {
      'Content-Type': 'audio/mpeg',
      'Transfer-Encoding': 'chunked'
    }
  });
}
```

### Voice Configuration

**Model Selection: eleven_turbo_v2**
- Optimized for low latency (~300ms)
- Good quality/speed balance
- Supports 29 languages
- Cost: ~$0.30 per 1000 characters

**Alternative: eleven_multilingual_v2**
- Higher quality, slower (~600ms)
- Better for formal content
- Use for important announcements

**Voice Settings Explained:**
- **Stability (0.5)**: Balance between expressiveness and consistency
  - Lower = more expressive, varied
  - Higher = more monotone, predictable
- **Similarity Boost (0.75)**: How closely to match the voice clone
  - Higher = closer to original voice
  - Lower = more generic
- **Style (0.0)**: Neutral delivery for professional tone
- **Speaker Boost (true)**: Enhances voice clarity

### Custom Voice Clone Setup

**Option A: Use Client's Voice Clone**
- Client creates voice clone in ElevenLabs UI (11 Labs Voice Lab)
- Requires 30 minutes of clear audio samples
- Client provides Voice ID (e.g., "21m00Tcm4TlvDq8ikWAM")
- Store in environment variable: `ELEVENLABS_VOICE_ID`

**Option B: Use Pre-made Voice**
- Select from ElevenLabs voice library
- Professional voices (Rachel, Domi, Bella, etc.)
- No training required, instant use

### Streaming Strategy

**Text Chunking for Voice:**
```typescript
function chunkTextForVoice(text: string): string[] {
  // Split on sentence boundaries
  const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];

  // Group small sentences together (avoid tiny audio chunks)
  const chunks: string[] = [];
  let buffer = '';

  for (const sentence of sentences) {
    buffer += sentence;

    // Send chunk when >100 chars or at natural pause
    if (buffer.length > 100 || sentence.endsWith('?') || sentence.endsWith('!')) {
      chunks.push(buffer.trim());
      buffer = '';
    }
  }

  if (buffer.trim()) {
    chunks.push(buffer.trim());
  }

  return chunks;
}
```

**Why chunk this way?**
- Avoids sending mid-sentence (sounds unnatural)
- Balances latency (don't wait for full response) vs quality
- Groups short sentences (prevents choppy playback)

### Frontend Audio Playback

```typescript
// Audio queue manager
class AudioQueue {
  private queue: ArrayBuffer[] = [];
  private audioContext: AudioContext;
  private isPlaying: boolean = false;

  constructor() {
    this.audioContext = new AudioContext();
  }

  async enqueue(audioData: ArrayBuffer) {
    this.queue.push(audioData);

    if (!this.isPlaying) {
      this.play();
    }
  }

  private async play() {
    this.isPlaying = true;

    while (this.queue.length > 0) {
      const audioData = this.queue.shift()!;
      const audioBuffer = await this.audioContext.decodeAudioData(audioData);

      const source = this.audioContext.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(this.audioContext.destination);

      await new Promise((resolve) => {
        source.onended = resolve;
        source.start();
      });
    }

    this.isPlaying = false;
  }

  stop() {
    this.queue = [];
    this.audioContext.suspend();
    this.isPlaying = false;
  }
}
```

### Error Handling & Fallbacks

**Voice Generation Failures:**
- If ElevenLabs API fails → show text only (graceful degradation)
- If quota exceeded → fallback to browser Speech Synthesis API
- If network slow → buffer minimum 2 seconds of audio before playback

**Audio Playback Issues:**
- If user's browser doesn't support Web Audio API → text-only mode
- If autoplay blocked → show "Click to hear voice" button
- If audio stutters → increase buffer size (trade latency for smoothness)

---

## Model Routing Strategy

### Why Model Routing?

Not all queries require the same computational power. Model routing intelligently selects the optimal LLM based on query complexity, saving costs while maintaining quality.

### Cost Comparison (per 1M tokens)

| Model | Input Cost | Output Cost | Best For |
|-------|-----------|-------------|----------|
| GPT-4o-mini | $0.15 | $0.60 | Simple questions, factual lookup |
| GPT-4o | $2.50 | $10.00 | Complex reasoning, emotional support |
| GPT-3.5-turbo | $0.50 | $1.50 | General conversation, quick responses |
| Claude 3.5 Sonnet | $3.00 | $15.00 | Deep analysis, strategic planning |
| Claude 3 Haiku | $0.25 | $1.25 | Fast responses, simple tasks |

### Routing Decision Tree

```typescript
interface RoutingDecision {
  model: string;
  reasoning: string;
  fallback?: string;
}

function selectModel(
  userMessage: string,
  conversationHistory: Message[],
  userContext: ToniContext
): RoutingDecision {

  // 1. Simple factual questions → Fast/cheap model
  if (isSimpleFactual(userMessage)) {
    return {
      model: 'gpt-4o-mini',
      reasoning: 'Simple factual query',
      fallback: 'gpt-4o'
    };
  }

  // 2. Emotional support or complex decision → Premium model
  if (containsEmotionalKeywords(userMessage) || isComplexDecision(userMessage)) {
    return {
      model: 'gpt-4o',
      reasoning: 'Requires empathy or complex reasoning',
      fallback: 'claude-3-5-sonnet'
    };
  }

  // 3. Strategic planning or deep analysis → Claude Sonnet
  if (requiresDeepAnalysis(userMessage)) {
    return {
      model: 'claude-3-5-sonnet',
      reasoning: 'Complex strategic thinking needed',
      fallback: 'gpt-4o'
    };
  }

  // 4. Long conversation context → Model with larger window
  if (conversationHistory.length > 10) {
    return {
      model: 'claude-3-5-sonnet', // 200k context window
      reasoning: 'Long conversation requires large context',
      fallback: 'gpt-4o'
    };
  }

  // 5. Default: GPT-4o (balanced quality/cost)
  return {
    model: 'gpt-4o',
    reasoning: 'Default balanced model',
    fallback: 'gpt-4o-mini'
  };
}
```

### Multi-Provider Setup

Support for multiple LLM providers enables:
- Automatic failover if one provider is down
- Cost optimization through competition
- A/B testing different models

**Supported Providers:**
- OpenAI (GPT-4o, GPT-4o-mini, GPT-3.5-turbo)
- Anthropic (Claude 3.5 Sonnet, Claude 3 Haiku)

### Expected Cost Savings

**Without Model Routing (all queries → GPT-4o):**
- 10,000 queries/month
- Avg 500 input tokens, 200 output tokens
- Cost: ~$325/month

**With Smart Routing:**
- 60% → GPT-4o-mini (simple queries): $8
- 30% → GPT-4o (standard queries): $100
- 10% → Claude Sonnet (complex): $45
- **Total: ~$153/month (53% savings)**

---

## Security & Privacy

### Security Principles

1. **Zero Trust Architecture**: Validate everything, trust nothing
2. **Data Minimization**: Only store what's necessary
3. **Defense in Depth**: Multiple layers of security
4. **Privacy by Design**: User data protection built-in from start

### Authentication & Authorization

**User Authentication Flow:**
```typescript
// Every request to toni-guide must include valid auth token
async function validateAuth(req: Request): Promise<User> {
  const authHeader = req.headers.get('Authorization');

  if (!authHeader?.startsWith('Bearer ')) {
    throw new Error('Unauthorized: Missing token');
  }

  const token = authHeader.replace('Bearer ', '');

  // Verify JWT with Supabase
  const { data, error } = await supabase.auth.getUser(token);

  if (error || !data.user) {
    throw new Error('Unauthorized: Invalid token');
  }

  return data.user;
}
```

### Row Level Security (RLS) Policies

```sql
-- Only users can access their own conversation history
ALTER TABLE conversation_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own conversations"
ON conversation_history
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create own conversations"
ON conversation_history
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Brand documents are readable by all authenticated users
ALTER TABLE brand_documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can read brand docs"
ON brand_documents
FOR SELECT
USING (auth.role() = 'authenticated');

-- Only admins can upload/modify brand documents
CREATE POLICY "Only admins can modify brand docs"
ON brand_documents
FOR ALL
USING (
  auth.uid() IN (
    SELECT user_id FROM user_roles WHERE role = 'admin'
  )
);
```

### Input Validation & Sanitization

**Comprehensive input validation:**
- Message length limits (max 2000 chars)
- Control character removal
- Prompt injection detection
- PII sanitization in logs
- Session ID validation

### Rate Limiting

**Default Limits:**
- 20 requests per minute per user
- 100 requests per hour per user
- Configurable by user tier

**Implementation:**
```typescript
async function checkRateLimit(userId: string): Promise<boolean> {
  const config = { maxRequests: 20, windowMs: 60_000 };

  const { data: requests } = await supabase
    .from('rate_limit_log')
    .select('created_at')
    .eq('user_id', userId)
    .gte('created_at', new Date(Date.now() - config.windowMs).toISOString());

  return !requests || requests.length < config.maxRequests;
}
```

### Data Privacy

**PII Handling:**
- Scrub email addresses, phone numbers, SSNs from logs
- Never log full API keys
- Encrypt sensitive data at rest

**Data Retention:**
- Conversation history: 90 days
- Rate limit logs: 1 hour
- Analytics: 1 year
- Brand documents: Indefinite (manual deletion)

**GDPR Compliance:**
- Right to access: User data export function
- Right to deletion: Complete user data purge
- Data portability: JSON export format

---

## Deployment & Operations

### Infrastructure Overview

**Deployment Architecture:**
```
Frontend (Vite/React) → Vercel/Netlify/Cloudflare Pages
Supabase Edge Functions → Supabase (managed Deno runtime)
Supabase Database → Supabase Cloud (managed PostgreSQL + pgvector)
External APIs → OpenAI, ElevenLabs, Anthropic
```

### Environment Setup

**Development:**
```bash
VITE_SUPABASE_URL=http://localhost:54321
VITE_SUPABASE_ANON_KEY=your_local_anon_key
OPENAI_API_KEY=sk-...
ELEVENLABS_API_KEY=...
ELEVENLABS_VOICE_ID=...
```

**Production:**
```bash
VITE_SUPABASE_URL=https://production-project.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
OPENAI_API_KEY=sk-... (production key with higher limits)
ELEVENLABS_API_KEY=... (pro tier)
ELEVENLABS_VOICE_ID=... (custom voice clone)
```

### Deployment Process

**1. Database Migrations**
```bash
# Enable pgvector extension
supabase db execute --file migrations/01_enable_pgvector.sql

# Create tables
supabase db execute --file migrations/02_create_brand_documents.sql
supabase db execute --file migrations/03_create_embeddings.sql
supabase db execute --file migrations/04_create_conversation_history.sql
supabase db execute --file migrations/05_create_analytics.sql
supabase db execute --file migrations/06_create_rls_policies.sql
supabase db execute --file migrations/07_create_functions.sql
supabase db execute --file migrations/08_create_indexes.sql
```

**2. Edge Functions Deployment**
```bash
# Deploy toni-guide function
supabase functions deploy toni-guide --project-ref production-project-id

# Deploy toni-voice function
supabase functions deploy toni-voice --project-ref production-project-id

# Set environment variables
supabase secrets set OPENAI_API_KEY=sk-... \
  ELEVENLABS_API_KEY=... \
  ELEVENLABS_VOICE_ID=... \
  --project-ref production-project-id
```

**3. Frontend Deployment**
```bash
npm run build
vercel deploy --prod
```

### Monitoring & Observability

**Metrics to Track:**

**Performance Metrics:**
- Response time (p50, p95, p99)
- Time to first token (TTFT)
- Voice generation latency
- RAG retrieval time

**Usage Metrics:**
- Requests per minute/hour/day
- Active users
- Conversations per user
- Model usage distribution

**Cost Metrics:**
- OpenAI API costs per day
- ElevenLabs costs per day
- Total cost per conversation
- Cost per user

**Quality Metrics:**
- User satisfaction (explicit feedback)
- Conversation abandonment rate
- Retry rate
- Error rate

### Health Checks

```typescript
export async function healthCheck(): Promise<HealthStatus> {
  const checks = await Promise.allSettled([
    checkDatabase(),
    checkOpenAI(),
    checkElevenLabs(),
    checkRAG()
  ]);

  return {
    healthy: checks.every(c => c.status === 'fulfilled'),
    timestamp: new Date().toISOString(),
    checks: {
      database: checks[0].status === 'fulfilled',
      openai: checks[1].status === 'fulfilled',
      elevenlabs: checks[2].status === 'fulfilled',
      rag: checks[3].status === 'fulfilled'
    }
  };
}
```

### Backup & Disaster Recovery

**Database Backups:**
- Supabase automatic daily backups (7-30 days retention)
- Manual backups before major changes
- Store in secure S3 bucket

**Recovery Procedures:**
1. Database corruption → Restore from Supabase backup
2. Lost embeddings → Regenerate from source documents
3. API key compromise → Rotate keys immediately, redeploy

---

## Testing Strategy

### Testing Pyramid

```
                    /\
                   /  \
                  /E2E \
                 /------\
                /        \
               /Integration\
              /------------\
             /              \
            /   Unit Tests   \
           /------------------\
```

### Unit Tests (70% of tests)

**Coverage Areas:**
- Input validation functions
- Text chunking logic
- Query classification (model routing)
- PII sanitization
- Prompt injection detection
- Cost calculation functions

### Integration Tests (20% of tests)

**Coverage Areas:**
- RAG retrieval pipeline (embedding → vector search → ranking)
- Edge Function → Database → External API flow
- Voice generation pipeline
- Authentication flow
- Rate limiting behavior

### End-to-End Tests (10% of tests)

**Coverage Areas:**
- Full user conversation flow (text + voice)
- Multi-turn conversations with context
- Error recovery scenarios
- Performance under load

### Load Testing

**Performance Benchmarks:**
- Simulate 10-50 concurrent users
- Measure response times under load
- Identify bottlenecks
- Verify auto-scaling behavior

**Success Criteria:**
- p95 response time <3s under 50 concurrent users
- Error rate <5% under load
- No memory leaks over 1-hour test

---

## Cost Analysis & Optimization

### Total Monthly Operating Costs

| Scenario | Users | Queries/Month | LLM Cost | Voice Cost | Database | **Total** |
|----------|-------|---------------|----------|------------|----------|-----------|
| MVP (text only) | 100 | 1,000 | $3 | $0 | $0 (Free) | **$3** |
| Launch (25% voice) | 500 | 5,000 | $15 | $38 | $25 | **$78** |
| Growth (50% voice) | 1,000 | 10,000 | $30 | $150 | $25 | **$205** |
| Scale (50% voice) | 5,000 | 50,000 | $150 | $750 | $25 | **$925** |

### Cost Optimization Strategies

**1. Smart Caching**
- Cache common responses to avoid LLM calls
- Cache frequent voice responses
- Expected savings: 15-20% reduction in LLM costs

**2. Voice Optimization**
- Cache common voice phrases
- Only generate voice for users who opt-in
- Expected savings: 30-40% reduction in voice costs

**3. Model Routing Optimization**
- Route simple queries to cheaper models
- Use premium models only when necessary
- Expected savings: 40-50% cost reduction

**4. RAG Optimization**
- Batch embedding operations
- Cache query embeddings
- Expected savings: 80% reduction in embedding costs

### Optimized Cost Estimate (With All Strategies)

| Scenario | Users | Queries/Month | **Total** | **Savings** |
|----------|-------|---------------|-----------|-------------|
| Launch | 500 | 5,000 | **$57** | **27%** |
| Growth | 1,000 | 10,000 | **$133** | **35%** |
| Scale | 5,000 | 50,000 | **$565** | **39%** |

---

## Implementation Roadmap

### Phase 0: Foundation Setup (Week 1)

**Tasks:**
- ☐ Create Supabase project (staging + production)
- ☐ Enable pgvector extension
- ☐ Set up environment variables
- ☐ Configure CORS and security settings
- ☐ Create GitHub repository structure
- ☐ Set up local development environment
- ☐ Document setup process

**Deliverables:**
- ✅ Supabase projects configured
- ✅ Local dev environment running
- ✅ README with setup instructions

### Phase 1: RAG Implementation (Week 2-3)

**Tasks:**
- ☐ Create brand_documents table
- ☐ Create document_embeddings table
- ☐ Create HNSW indexes
- ☐ Implement RLS policies
- ☐ Build document upload function
- ☐ Implement text chunking logic
- ☐ Create embedding generation script
- ☐ Implement search_documents RPC function
- ☐ Upload THH Brand Kit PDF
- ☐ Generate embeddings for all chunks
- ☐ Test retrieval with sample queries

**Success Criteria:**
- Brand Kit fully embedded (all chunks)
- Search returns relevant results >80% of time
- Retrieval time <200ms (p95)

**Deliverables:**
- ✅ RAG pipeline operational
- ✅ THH brand docs embedded and searchable
- ✅ Test suite for RAG functionality

### Phase 2: Text Chat with OpenAI (Week 3-4)

**Tasks:**
- ☐ Create toni-guide Edge Function
- ☐ Implement authentication middleware
- ☐ Add input validation and sanitization
- ☐ Build RAG integration
- ☐ Implement streaming response
- ☐ Add error handling and logging
- ☐ Craft Toni's system prompt
- ☐ Update ToniGuide component
- ☐ Implement streaming text display
- ☐ Test on desktop and mobile
- ☐ Deploy to staging environment

**Success Criteria:**
- Users can chat with Toni via text
- RAG context appears in responses
- Response time <2s (p95)
- Error rate <1%

**Deliverables:**
- ✅ Text chat functional in staging
- ✅ RAG enhancing responses
- ✅ Integration tests passing

### Phase 3: Voice Integration (Week 5)

**Tasks:**
- ☐ Create toni-voice Edge Function
- ☐ Integrate ElevenLabs API
- ☐ Implement audio streaming
- ☐ Add voice caching logic
- ☐ Build AudioQueue class
- ☐ Implement audio playback
- ☐ Add voice/text mode toggle
- ☐ Test on multiple browsers
- ☐ Handle autoplay restrictions
- ☐ Set up custom voice clone

**Success Criteria:**
- Voice plays smoothly without stuttering
- Text-to-speech latency <2s
- Works on Chrome, Firefox, Safari
- Fallback works when ElevenLabs unavailable

**Deliverables:**
- ✅ Voice responses working
- ✅ Audio streaming optimized
- ✅ Cross-browser compatibility verified

### Phase 4: Model Routing & Optimization (Week 6)

**Tasks:**
- ☐ Build query classification logic
- ☐ Implement model selection algorithm
- ☐ Add multi-provider support (OpenAI + Anthropic)
- ☐ Create fallback strategy
- ☐ Create response_cache table
- ☐ Implement cache hit/miss logic
- ☐ Create llm_usage_analytics table
- ☐ Log all API calls with costs
- ☐ Set up budget alerts

**Success Criteria:**
- Model routing saves 40%+ on costs
- Cache hit rate >20% for common queries
- Cost tracking accurate to within 5%
- Budget alerts working

**Deliverables:**
- ✅ Model routing operational
- ✅ Caching reducing costs
- ✅ Cost monitoring dashboard

### Phase 5: Security & Monitoring (Week 7)

**Tasks:**
- ☐ Implement rate limiting
- ☐ Add prompt injection detection
- ☐ Set up PII sanitization
- ☐ Configure audit logging
- ☐ Review and test RLS policies
- ☐ Create monitoring views
- ☐ Set up error alerting
- ☐ Configure performance monitoring
- ☐ Implement data retention policies
- ☐ Complete API documentation

**Success Criteria:**
- Security audit passes
- All monitoring alerts functional
- Data retention policies enforced
- Documentation complete

**Deliverables:**
- ✅ Production-ready security
- ✅ Monitoring and alerting operational
- ✅ Complete documentation

### Phase 6: Production Launch (Week 8)

**Tasks:**
- ☐ Final staging tests
- ☐ Load testing
- ☐ Review all configurations
- ☐ Deploy to production
- ☐ Run smoke tests
- ☐ Monitor error rates
- ☐ Monitor performance
- ☐ Monitor costs
- ☐ Collect user feedback

**Success Criteria:**
- Zero critical bugs in first 24 hours
- 99%+ uptime
- Response time SLAs met
- Positive user feedback
- Costs within budget

**Deliverables:**
- ✅ Production system live
- ✅ Users successfully using Toni AI
- ✅ Monitoring showing healthy metrics

### Post-Launch Enhancements (Month 2-3)

**Priorities:**
1. Conversation Memory: Multi-turn context beyond single session
2. User Personalization: Learn user preferences over time
3. Voice Input: Add speech-to-text for voice questions
4. Advanced Analytics: User satisfaction scoring, topic analysis
5. Admin Dashboard: Review conversations, manage brand docs

### Month 4-6 Priorities

1. Fine-tuned Model: Train custom model on THH data
2. Proactive Suggestions: Toni suggests next steps without being asked
3. Integration: Connect to housing program management tools
4. Mobile App: Native iOS/Android app
5. Multi-language Support: Spanish, other languages

---

## Risk Management

### Identified Risks & Mitigations

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| OpenAI API outage | High | Low | Multi-provider fallback (Anthropic) |
| ElevenLabs quota exceeded | Medium | Medium | Usage monitoring, budget alerts, browser TTS fallback |
| Poor retrieval quality | High | Medium | Human review of responses, continuous tuning |
| Cost overruns | High | Medium | Aggressive caching, model routing, budget alerts |
| Security breach | Critical | Low | Defense in depth, security audits, monitoring |
| Database performance | Medium | Low | Proper indexing, query optimization, caching |

### Rollback Plan

If critical issues arise in production:

1. **Immediate**: Switch to previous stable version
2. **15 minutes**: Notify users of issue via status page
3. **1 hour**: Root cause analysis
4. **4 hours**: Fix deployed to staging, tested
5. **8 hours**: Fix deployed to production
6. **24 hours**: Post-mortem completed

---

## Success Metrics Dashboard

### Track Weekly

- Active users
- Conversations per user
- Average session length
- Response time (p50, p95, p99)
- Error rate
- Cache hit rate
- Cost per conversation
- User satisfaction score

### Track Monthly

- Monthly active users (MAU)
- User retention rate
- Total conversations
- Total cost
- Cost per user
- Feature adoption rates
- Top user questions/topics

---

## Conclusion

This design document provides a comprehensive blueprint for implementing Toni AI with RAG and voice capabilities. The architecture is:

- **Scalable**: Supports growth from 100 to 10,000+ users
- **Cost-Effective**: Smart routing and caching optimize expenses
- **Secure**: Defense-in-depth security with authentication, rate limiting, and input validation
- **Performant**: Sub-2-second text response, sub-4-second voice response
- **Maintainable**: Clear separation of concerns, comprehensive testing

### Next Steps

1. **Get client approval** on this design
2. **Gather required assets**:
   - Custom GPT instructions/system prompt
   - THH Brand Kit PDF
   - ElevenLabs Voice ID (if custom voice)
   - API keys (OpenAI, ElevenLabs)
3. **Begin Phase 0** (Foundation Setup)
4. **Iterative development** with weekly check-ins

---

**Document Version:** 1.0
**Last Updated:** 2026-01-24
**Status:** Ready for Client Review
