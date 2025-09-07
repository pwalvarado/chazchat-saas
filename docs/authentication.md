# Authentication

This section details the project's authentication mechanisms.

## `app/auth/callback/route.ts`

This route handles the callback from OAuth providers after a user signs in. It exchanges the authorization code for a session with Supabase and redirects the user to the appropriate page.

**Method:** `GET`

**Query Parameters:**

-   `code`: (string) The authorization code from the OAuth provider.
-   `next`: (string, optional) The URL to redirect to after successful authentication.

**Dependencies:**

-   `@supabase/auth-helpers-nextjs`
-   `next/headers`
-   `next/server`

## `contexts/AuthContext.tsx`

This context provides authentication state and functions throughout the application. It uses the Supabase client for authentication and manages user sessions. It also includes functions for signing in with Google, signing in/up with email, signing out, updating passwords, updating emails, resetting passwords, and checking subscription status. It handles account reactivation if a previously soft-deleted user signs in again.

**Provides:**

-   `user`: (User | null) The currently authenticated user.
-   `session`: (Session | null) The current authentication session.
-   `isLoading`: (boolean) Indicates whether authentication is in progress.
-   `supabase`: (SupabaseClient) The Supabase client instance.
-   `signInWithGoogle`: (() => Promise<void>) Function to sign in with Google.
-   `signInWithEmail`: ((email: string, password: string) => Promise<{ user: User | null; session: Session | null; }>) Function to sign in with email and password.
-   `signOut`: (() => Promise<void>) Function to sign out the user.
-   `signUpWithEmail`: ((email: string, password: string) => Promise<{ data: { user: User | null; } | null; error: Error | null; }>) Function to sign up with email and password.
-   `updatePassword`: ((newPassword: string) => Promise<void>) Function to update the user's password.
-   `updateEmail`: ((newEmail: string) => Promise<void>) Function to update the user's email.
-   `resetPassword`: ((email: string) => Promise<void>) Function to send a password reset email.
-   `isSubscriber`: (boolean) Indicates whether the user has an active subscription.
-   `deleteAccount`: (() => Promise<void>) Function to delete the user's account (soft delete).

**Dependencies:**

-   `react`
-   `@/utils/supabase`
-   `@supabase/supabase-js`

## `contexts/ProtectedRoute.tsx`

This component protects routes that require authentication. It redirects unauthenticated users to the login page, preserving the intended destination URL for redirection after successful login.

**Props:**

-   `children`: (React.ReactNode) The child components to render if the user is authenticated or on a public route.

**Dependencies:**

-   `react`
-   `@/contexts/AuthContext`
-   `next/navigation`