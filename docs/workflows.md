# Workflows

This section outlines the key workflows within the project.

## 1. User Signup/Login

1.  **User visits the landing page (`app/page.tsx`).**
2.  **User clicks "Sign in" (redirects to `app/login/page.tsx`).**
3.  **User chooses to sign in with Google or email/password.**

    -   **Google Sign-In:**
        1.  `LoginForm` component calls `signInWithGoogle` from `AuthContext`.
        2.  User is redirected to Google's OAuth flow.
        3.  After successful authentication, Google redirects back to `app/auth/callback/route.ts`.
        4.  The callback route exchanges the code for a session and redirects the user to the dashboard (`app/dashboard/page.tsx`).

    -   **Email/Password Sign-In:**
        1.  User enters email and password in `LoginForm`.
        2.  `LoginForm` calls `onSubmit` prop, which calls `signInWithEmail` from `AuthContext`.
        3.  If successful, the user is redirected to the dashboard.

    -   **Email/Password Sign-Up:**
        1.  User clicks "Sign up" in `LoginForm`.
        2.  User enters email and password.
        3.  `LoginForm` calls `onSubmit` prop, which calls `signUpWithEmail` from `AuthContext`.
        4.  If successful, the user is redirected to verify their email (`app/verify-email/page.tsx`).
        5.  After email verification, the user can log in.

4.  **`AuthContext` manages the user session and updates the `user` state.**
5.  **`ProtectedRoute` ensures that only authenticated users can access protected routes.**

## 2. Subscription Purchase

1.  **Unsubscribed user visits the dashboard (`app/dashboard/page.tsx`) or profile page (`app/profile/page.tsx`).**
2.  **User is redirected to the payment page (`app/pay/page.tsx`).**
3.  **User clicks the "Start Free Trial" or "Subscribe" button.**
4.  **`StripeBuyButton` component is rendered, embedding the Stripe Buy Button.**
5.  **User completes the purchase through Stripe.**
6.  **Stripe sends a `checkout.session.completed` webhook event to `app/api/stripe/webhook/route.ts`.**
7.  **The webhook handler creates a new subscription record in Supabase.**
8.  **The user is redirected to the profile page (`app/profile/page.tsx`) with a success message.**

## 3. Subscription Cancellation

1.  **Subscribed user visits the profile page (`app/profile/page.tsx`).**
2.  **User clicks the "Cancel Subscription" button.**
3.  **A confirmation modal appears (`isCancelModalOpen` state).**
4.  **User confirms the cancellation.**
5.  **`handleCancelSubscription` function is called.**
6.  **A request is sent to `app/api/stripe/cancel/route.ts`.**
7.  **The API route updates the subscription in Stripe to cancel at the end of the period.**
8.  **The API route updates the subscription record in Supabase.**
9.  **The profile page is refreshed, showing the updated subscription status.**

## 4. Subscription Reactivation

1.  **User with a canceled subscription (but still within the billing period) visits the profile page (`app/profile/page.tsx`).**
2.  **User clicks the "Resume Subscription" button.**
3.  **`handleReactivateSubscription` function is called.**
4.  **A request is sent to `app/api/stripe/reactivate/route.ts`.**
5.  **The API route updates the subscription in Stripe to remove the `cancel_at_period_end` flag.**
6.  **The API route updates the subscription record in Supabase.**
7.  **The profile page is refreshed, showing the updated subscription status.**

## 5. Password Reset

1.  **User clicks "Forgot your password?" on the login page.**
2.  **`ForgotPasswordModal` is displayed.**
3.  **User enters their email address.**
4.  **`handleResetPassword` function is called.**
5.  **A request is sent to Supabase to initiate a password reset.**
6.  **Supabase sends a password reset email to the user.**
7.  **User clicks the link in the email, which redirects to `app/update-password/page.tsx`.**
8.  **User enters a new password.**
9.  **`handleSubmit` function is called.**
10. **A request is sent to Supabase to update the user's password.**
11. **User is redirected to the login page.**

## 6. Account Deletion (Soft Delete)

1.  **User visits the profile page (`app/profile/page.tsx`).**
2.  **User clicks the "Delete Account" button.**
3.  **A confirmation modal appears.**
4.  **User confirms the deletion.**
5.  **`handleDeleteAccount` function is called.**
6.  **A request is sent to `app/api/user/delete/route.ts`.**
7.  **The API route cancels any active Stripe subscriptions.**
8.  **The API route soft deletes the user's profile in Supabase.**
9.  **The API route marks any subscriptions associated with the user as canceled.**
10. **The user is signed out.**

## 7. Onboarding Tour

1.  **First-time user visits the dashboard (`app/dashboard/page.tsx`).**
2.  **`OnboardingTour` component checks if the user has completed onboarding.**
3.  **If not, the tour is displayed.**
4.  **The tour guides the user through key features.**
5.  **When the tour is completed, the `has_completed_onboarding` flag is set in the `user_preferences` table in Supabase.**