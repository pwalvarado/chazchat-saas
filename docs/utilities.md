# Utilities

This section describes the project's utility functions and helpers.

## `utils/analytics.ts`

Provides functions for tracking events and identifying users with PostHog.

**Functions:**

-   `trackEvent(eventName: string, properties?: EventProperties)`: Tracks a custom event with optional properties.
-   `identifyUser(userId: string, properties?: EventProperties)`: Identifies a user with PostHog, associating events with a specific user.

**Dependencies:**

-   `posthog-js`

## `utils/cors.ts`

Provides a function for adding CORS headers to API responses.

**Functions:**

-   `getCorsHeaders(request: NextRequest)`: Returns an object containing CORS headers based on the request origin.
-   `withCors(handler: Function)`: A higher-order function that wraps an API route handler to add CORS headers to the response.

**Dependencies:**

-   `next/server`

## `utils/env.ts`

Validates that all required environment variables are set.

**Functions:**

-   `validateEnv()`: Throws an error if any required environment variable is missing.

**Dependencies:** None

## `utils/posthog.ts`

Initializes the PostHog client for analytics.

**Functions:**

-   `initPostHog()`: Initializes the PostHog client with the provided API key and host. It disables autocapture and pageview tracking, configures persistence, and handles errors.

**Dependencies:**

-   `posthog-js`

## `utils/supabase-admin.ts`

Creates a Supabase client with the service role key for administrative tasks. This client bypasses Row Level Security (RLS) policies.

**Exports:**

-   `supabaseAdmin`: The Supabase client instance.

**Dependencies:**

-   `@supabase/supabase-js`

## `utils/supabase.ts`

Creates a Supabase client with the anon key for client-side interactions.

**Exports:**

-   `supabase`: The Supabase client instance.

**Dependencies:**

-   `@supabase/supabase-js`