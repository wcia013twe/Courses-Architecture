import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, cf-access-jwt-assertion',
}

interface CloudflareJWTPayload {
  email: string
  name?: string
  sub: string
  iat: number
  exp: number
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // 1. Extract Cloudflare JWT from request header
    const cfJwt = req.headers.get('Cf-Access-Jwt-Assertion')

    if (!cfJwt) {
      return new Response(
        JSON.stringify({
          error: 'No Cloudflare Access JWT found',
          message: 'User must be authenticated via Cloudflare Access'
        }),
        {
          status: 401,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }

    // 2. Decode JWT to get user email (Cloudflare already validated it at the edge)
    // We trust this JWT because it can only be set by Cloudflare Access
    let payload: CloudflareJWTPayload
    try {
      const base64Payload = cfJwt.split('.')[1]
      const decodedPayload = atob(base64Payload)
      payload = JSON.parse(decodedPayload)
    } catch (error) {
      return new Response(
        JSON.stringify({
          error: 'Invalid JWT format',
          message: 'Failed to decode Cloudflare Access JWT'
        }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }

    const email = payload.email
    const name = payload.name || email.split('@')[0]

    if (!email) {
      return new Response(
        JSON.stringify({
          error: 'No email in JWT',
          message: 'Cloudflare Access JWT must contain email claim'
        }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }

    // 3. Initialize Supabase client with service role key (bypass RLS)
    const supabaseUrl = Deno.env.get('SUPABASE_URL')
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')

    if (!supabaseUrl || !supabaseServiceKey) {
      return new Response(
        JSON.stringify({
          error: 'Server configuration error',
          message: 'Supabase credentials not configured'
        }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    // 4. Check if user profile exists in Supabase
    const { data: existingProfile, error: fetchError } = await supabase
      .from('profiles')
      .select('*')
      .eq('email', email)
      .single()

    if (fetchError && fetchError.code !== 'PGRST116') {
      // PGRST116 = not found (expected for new users)
      console.error('Error fetching profile:', fetchError)
      return new Response(
        JSON.stringify({
          error: 'Database error',
          message: 'Failed to fetch user profile'
        }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }

    // 5. Auto-create profile if this is first login
    if (!existingProfile) {
      console.log('Creating new profile via Cloudflare SSO', { email, name })

      const { data: newProfile, error: insertError } = await supabase
        .from('profiles')
        .insert({
          email,
          full_name: name,
          onboarding_completed: false,
          auto_created_via_sso: true,
          terms_accepted_at: null,
          privacy_accepted_at: null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .select()
        .single()

      if (insertError) {
        console.error('Error creating profile:', insertError)
        return new Response(
          JSON.stringify({
            error: 'Failed to create profile',
            message: insertError.message
          }),
          {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
          }
        )
      }

      return new Response(
        JSON.stringify({
          profile: newProfile,
          isNewUser: true
        }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      )
    }

    // 6. Return existing profile
    return new Response(
      JSON.stringify({
        profile: existingProfile,
        isNewUser: false
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )

  } catch (error) {
    console.error('Unexpected error:', error)
    return new Response(
      JSON.stringify({
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error'
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )
  }
})
