/* eslint-disable @typescript-eslint/no-explicit-any */
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

interface FlowiseRequest {
  question: string
  chatflowId?: string
  sessionId?: string
  overrideConfig?: Record<string, any>
  streaming?: boolean
}

// @ts-expect-error - Deno types not available in IDE
serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', {
      status: 200,
      headers: corsHeaders
    })
  }

  try {
    const { question, chatflowId, sessionId, overrideConfig, streaming }: FlowiseRequest = await req.json()

    console.log('🔵 [Flowise Debug] Incoming request:', { question, chatflowId, sessionId, streaming })

    // Validate required fields
    if (!question) {
      return new Response(
        JSON.stringify({ error: 'Question is required' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }

    // Get Flowise configuration from environment
    const FLOWISE_API_URL = Deno.env.get('FLOWISE_API_URL') || 'https://your-flowise-instance.com/api/v1/prediction'
    const FLOWISE_API_KEY = Deno.env.get('FLOWISE_API_KEY')
    const DEFAULT_CHATFLOW_ID = Deno.env.get('FLOWISE_CHATFLOW_ID') || ''

    console.log('🔵 [Flowise Debug] Config:', {
      FLOWISE_API_URL,
      hasApiKey: !!FLOWISE_API_KEY,
      DEFAULT_CHATFLOW_ID
    })

    if (!FLOWISE_API_KEY) {
      throw new Error('FLOWISE_API_KEY is not configured')
    }

    // Prepare request to Flowise
    const flowisePayload = {
      question,
      chatflowId: chatflowId || DEFAULT_CHATFLOW_ID,
      streaming: streaming || false,
      ...(sessionId && { sessionId }),
      ...(overrideConfig && { overrideConfig })
    }

    console.log('🔵 [Flowise Debug] Payload to Flowise:', flowisePayload)

    // Call Flowise API
    const flowiseResponse = await fetch(FLOWISE_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${FLOWISE_API_KEY}`
      },
      body: JSON.stringify(flowisePayload)
    })

    console.log('🔵 [Flowise Debug] Flowise response status:', flowiseResponse.status, flowiseResponse.statusText)

    if (!flowiseResponse.ok) {
      const errorText = await flowiseResponse.text()
      console.error('Flowise API error:', {
        status: flowiseResponse.status,
        statusText: flowiseResponse.statusText,
        body: errorText
      })
      throw new Error(`Flowise API error: ${flowiseResponse.status} - ${errorText}`)
    }

    // If streaming is requested, pipe the response directly
    if (streaming && flowiseResponse.body) {
      return new Response(flowiseResponse.body, {
        status: 200,
        headers: {
          ...corsHeaders,
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          'Connection': 'keep-alive',
        }
      })
    }

    // Non-streaming: return JSON response
    const flowiseData = await flowiseResponse.json()

    console.log('🔵 [Flowise Debug] Flowise response data:', flowiseData)

    return new Response(
      JSON.stringify(flowiseData),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )

  } catch (error) {
    console.error('Error in flowise-chat function:', error)

    const errorMessage = error instanceof Error ? error.message : 'Internal server error';
    const errorDetails = error instanceof Error ? error.toString() : String(error);

    return new Response(
      JSON.stringify({
        error: errorMessage,
        details: errorDetails
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )
  }
})
