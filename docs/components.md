# Components

This section describes the project's reusable components.

## `AccountManagement.tsx`

This component allows users to manage their account details, including resetting their password and deleting their account. It distinguishes between OAuth users (e.g., Google) and email/password users.

**Props:** None

**Dependencies:**

-   `react`
-   `@/contexts/AuthContext`
-   `next/navigation`

## `DemoWidget.tsx`

This component provides a placeholder for a demo widget, likely intended to showcase code generation based on user feedback.

**Props:** None

**Dependencies:** None

## `ForgotPasswordModal.tsx`

This modal allows users to request a password reset email.

**Props:**

-   `isOpen`: (boolean) Controls whether the modal is open.
-   `onClose`: (() => void) Callback function to close the modal.

**Dependencies:**

-   `react`
-   `@/contexts/AuthContext`

## `LoadingSpinner.tsx`

A simple loading spinner component, typically used as a Suspense fallback.

**Props:** None

**Dependencies:** None

## `LoginForm.tsx`

This component provides a login form with options for email/password authentication and Google sign-in. It also includes a link to the forgot password modal.

**Props:**

-   `onSubmit`: ((email: string, password: string, isSignUp: boolean) => Promise<void>) Callback function for email/password authentication.
-   `onGoogleSignIn`: (() => Promise<void>) Callback function for Google sign-in.
-   `isLoading`: (boolean) Indicates whether an authentication request is in progress.
-   `error`: (string | undefined) An optional error message to display.

**Dependencies:**

-   `react`
-   `./ForgotPasswordModal`
-   `next/image`

## `MetricCard.tsx`

Displays a metric with an icon, number, and label.

**Props:**

- `number`: (string) The metric value to display.
- `label`: (string) The label for the metric.
- `icon`: (ReactNode) The icon to display.

**Dependencies:**

- `react`

## `OnboardingTour.tsx`

This component provides a guided tour for first-time users, highlighting key features and UI elements.

**Props:**

- `isFirstTime`: (boolean) Whether it's the user's first time using the app.
- `onComplete`: (() => void) Callback function to be called when the tour is completed.

**Dependencies:**

- `react`
- `@headlessui/react`
- `@/utils/supabase`

## `PostHogErrorBoundary.tsx`

An error boundary component that logs errors to PostHog. It renders nothing if an error occurs.

**Props:**

- `children`: (ReactNode) The child components to be wrapped by the error boundary.

**Dependencies:**

- `react`

## `PostHogPageView.tsx`

Tracks page views using PostHog.

**Props:** None

**Dependencies:**

- `next/navigation`
- `react`
- `posthog-js/react`

## `PricingSection.tsx`

Displays pricing tiers for the application.

**Props:** None

**Dependencies:**

-   `framer-motion`
-   `lucide-react`
-   `react`
-   `next/navigation`

## `StripeBuyButton.tsx`

Integrates with Stripe to handle subscription purchases.

**Props:**

-   `buyButtonId`: (string) The ID of the Stripe Buy Button.
-   `publishableKey`: (string) The Stripe publishable key.
-   `className`: (string | undefined) Optional CSS class names.

**Dependencies:**

-   `react`
-   `@/contexts/AuthContext`
-   `next/navigation`

## `SubscriptionStatus.tsx`

Displays the user's current subscription status.

**Props:** None

**Dependencies:**

-   `@/hooks/useSubscription`
-   `next/navigation`

## `TopBar.tsx`

The top navigation bar of the application. It displays the application logo, login/logout buttons, and user profile information.

**Props:** None

**Dependencies:**

-   `react`
-   `@/contexts/AuthContext`
-   `next/navigation`
-   `next/link`
-   `@/hooks/useSubscription`
-   `@/hooks/useTrialStatus`

## `TypewriterEffect.tsx`

Creates an animated typewriter effect for text.

**Props:**

-   `text`: (string) The text to animate.
-   `delay`: (number, optional) The delay between characters (default: 50ms).

**Dependencies:**

-   `react`

## `VideoModal.tsx`

A modal that displays a YouTube video.

**Props:**

- `isOpen`: (boolean) Controls whether the modal is open.
- `onClose`: (() => void) Callback function to close the modal.
- `videoId`: (string) The ID of the YouTube video.

**Dependencies:**

- `framer-motion`
- `lucide-react`