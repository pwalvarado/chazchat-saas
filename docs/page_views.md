# Page Views

This section analyzes the project's page views and their functionalities.

## `app/page.tsx`

This is the landing page of the application. It showcases the features of the project, including authentication, payments, and database integration. It uses a sticky navigation bar for easy access to different sections. It also includes a demo video modal and calls to action for starting a free trial or watching a demo.

**Key Components:**

-   `TypewriterEffect`: Animated text effect for previews.
-   `PricingSection`: Displays pricing information.
-   `VideoModal`: Shows a demo video.
-   `useAuth`: Custom hook for authentication.
-   `useTrialStatus`: Custom hook for trial status.
-   Framer Motion components for animations.

**Dependencies:**

-   `@/contexts/AuthContext`
-   `@/components/PricingSection`
-   `@/hooks/useTrialStatus`
-   `@/components/TypewriterEffect`
-   `@/components/VideoModal`
-   `react-icons`
-   `lucide-react`
-   `framer-motion`
-   `react-intersection-observer`
-   `react`
-   `next/navigation`
-  `react-scroll`

## `app/dashboard/page.tsx`

This page provides an overview of the user's dashboard, displaying metrics like total users, revenue, active sessions, and growth rate. It also shows recent activity. Access is restricted to users with a valid subscription or trial.

**Key Components:**

-   `useAuth`: Custom hook for authentication.
-   `useSubscription`: Custom hook for subscription status.
-   `useTrialStatus`: Custom hook for trial status.
-   Framer Motion components for animations.
-   Lucide React icons.

**Dependencies:**

-   `@/contexts/AuthContext`
-   `@/hooks/useSubscription`
-   `@/hooks/useTrialStatus`
-   `@/utils/supabase`
-   `react`
-   `next/navigation`
-   `framer-motion`
-   `lucide-react`

## `app/login/page.tsx`

This page handles user login and signup. It uses the `LoginForm` component and redirects authenticated users to the dashboard.

**Key Components:**

-   `LoginForm`: Handles email/password and Google sign-in.
-   `useAuth`: Custom hook for authentication.

**Dependencies:**

-   `react`
-   `@/contexts/AuthContext`
-   `next/navigation`
-   `@/components/LoginForm`

## `app/pay/page.tsx`

This page allows users to purchase a subscription using Stripe. It redirects users with active subscriptions to their profile.

**Key Components:**

-   `StripeBuyButton`: Integrates with Stripe for payments.
-   `SubscriptionStatus`: Displays the user's subscription status.
-   `useSubscription`: Custom hook for subscription status.

**Dependencies:**

-   `react`
-   `next/navigation`
-   `@/hooks/useSubscription`
-   `@/components/StripeBuyButton`
-   `@/components/SubscriptionStatus`

## `app/profile/page.tsx`

This page displays user profile information and subscription status. It allows users to manage their account and cancel or reactivate their subscription.

**Key Components:**

- `AccountManagement`: Component to manage user account details.
- `useAuth`: Custom hook for authentication.
- `useSubscription`: Custom hook for managing subscription.
- `StripeBuyButton`: Integrates with Stripe for payments.
- `useTrialStatus`: Custom hook for trial status.

**Dependencies:**

- `react`
- `next/navigation`
- `next/link`
- `@/contexts/AuthContext`
- `@/hooks/useSubscription`
- `@/hooks/useTrialStatus`
- `@/components/AccountManagement`
- `@/components/LoadingSpinner`
- `@/components/StripeBuyButton`
- `react-error-boundary`

## `app/reset-password/page.tsx`

This page handles password reset requests. It sends a reset link to the user's email address.

**Key Components:**

-   `useAuth`: Custom hook for authentication (specifically, accessing the Supabase client).

**Dependencies:**

-   `react`
-   `@/contexts/AuthContext`
-   `next/navigation`
-  `@/components/LoadingSpinner`

## `app/update-password/page.tsx`

This page allows users to update their password after clicking a reset link.

**Key Components:**

-   `useAuth`: Custom hook for authentication (specifically, accessing the Supabase client).

**Dependencies:**

-   `react`
-   `@/contexts/AuthContext`
-   `next/navigation`

## `app/verify-email/page.tsx`

This page is displayed after a user signs up and needs to verify their email address. It provides instructions and a countdown timer for resending the verification email.

**Key Components:**
- `useAuth`: Custom hook for authentication.

**Dependencies:**

- `react`
- `next/navigation`
- `@/contexts/AuthContext`
- `@/components/LoadingSpinner`