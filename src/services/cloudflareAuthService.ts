import { supabase } from '@/integrations/supabase/client';

export interface CloudflareAuthProfile {
  id: string;
  email: string;
  full_name: string | null;
  onboarding_completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface CloudflareAuthResponse {
  profile: CloudflareAuthProfile;
  isNewUser: boolean;
}

/**
 * Check if we're in development mode
 */
const isDevelopment = import.meta.env.DEV;

/**
 * Authenticates user via Cloudflare Access (production) or returns null (development)
 *
 * **Development Mode**: Returns null to skip Cloudflare auth and use traditional Supabase auth
 * **Production Mode**: Calls edge function to extract JWT and auto-create/fetch profile
 *
 * This function calls the Supabase Edge Function which:
 * 1. Extracts the Cloudflare Access JWT from the request header
 * 2. Decodes the JWT to get the user's email
 * 3. Auto-creates a Supabase profile if it's the user's first login
 * 4. Returns the profile and onboarding status
 *
 * @returns CloudflareAuthResponse with profile data in production, null in development
 * @throws Error if Cloudflare JWT is missing or invalid (production only)
 */
/**
 * Extract Cloudflare Access JWT from cookies
 * Cloudflare Access sets a cookie called CF_Authorization with the JWT
 */
function getCloudflareJWT(): string | null {
  const cookies = document.cookie.split(';');
  for (const cookie of cookies) {
    const [name, value] = cookie.trim().split('=');
    if (name === 'CF_Authorization') {
      return decodeURIComponent(value);
    }
  }
  return null;
}

export async function authenticateWithCloudflare(): Promise<CloudflareAuthResponse | null> {
  // In development, skip Cloudflare auth and use traditional Supabase auth
  if (isDevelopment) {
    console.log('☁️ [CloudflareAuth] Development mode detected - skipping Cloudflare auth, using traditional Supabase auth');
    return null;
  }

  console.log('☁️ [CloudflareAuth] Production mode - attempting Cloudflare Access JWT authentication');

  try {
    // Extract the JWT from Cloudflare Access cookie
    const cfJwt = getCloudflareJWT();

    if (!cfJwt) {
      console.log('☁️ [CloudflareAuth] No CF_Authorization cookie found - user may need to authenticate');
      return null;
    }

    console.log('☁️ [CloudflareAuth] Found Cloudflare JWT in cookie, sending to edge function');

    // Production: Call the edge function and pass the JWT as a header
    const { data, error } = await supabase.functions.invoke('cloudflare-auth', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Cf-Access-Jwt-Assertion': cfJwt,
      },
    });

    if (error) {
      console.error('☁️ [CloudflareAuth] Edge function error:', error);
      throw new Error(error.message || 'Failed to authenticate with Cloudflare Access');
    }

    if (!data || !data.profile) {
      console.error('☁️ [CloudflareAuth] Invalid response - no profile data:', data);
      throw new Error('Invalid response from Cloudflare auth');
    }

    console.log('☁️ [CloudflareAuth] ✓ Successfully authenticated with Cloudflare Access JWT', {
      email: data.profile.email,
      isNewUser: data.isNewUser,
      onboardingCompleted: data.profile.onboarding_completed
    });

    return data as CloudflareAuthResponse;
  } catch (error) {
    console.error('☁️ [CloudflareAuth] Authentication error:', error);
    throw error;
  }
}

