# Product Context

## Why This Project Exists

- To provide a template and starting point for SaaS application development using Next.js, Supabase, and Stripe.
- To demonstrate best practices for user authentication, subscription management, and dashboard implementation in a modern web application.
- To serve as a learning resource for developers looking to build similar applications.

## Problems It Solves

- Eliminates the need to set up basic SaaS functionalities from scratch, such as authentication, payments, and user dashboards.
- Provides a well-structured and documented codebase, reducing development time and potential errors.
- Offers a practical example of integrating key technologies like Next.js, Supabase, and Stripe.

## How It Should Work

- **Landing Page (`app/page.tsx`):** Showcases the application features and provides calls to action (sign up, demo).
- **Authentication (`app/login/page.tsx`, `app/auth/callback/route.ts`, `contexts/AuthContext.tsx`):** Users can sign up/log in with Google or email/password. Authentication state is managed using `AuthContext`. Protected routes (`ProtectedRoute.tsx`) ensure only authenticated users can access certain pages.
- **Dashboard (`app/dashboard/page.tsx`):** Authenticated users can access a dashboard with key metrics and a general overview.
- **Subscription (`app/pay/page.tsx`, `components/StripeBuyButton.tsx`, `app/api/stripe/webhook/route.ts`):** Users can subscribe to paid plans via Stripe. Webhooks handle subscription events and update the database. Subscription status is managed using `useSubscription` hook and displayed in `SubscriptionStatus.tsx`.
- **Profile (`app/profile/page.tsx`):** Users can manage their profile, view subscription status, and manage account settings.
- **Password Reset (`app/reset-password/page.tsx`, `app/update-password/page.tsx`):** Users can reset their passwords via email.
- **Email Verification (`app/verify-email/page.tsx`):** New users are prompted to verify their email address.
- **Account Deletion (`app/api/user/delete/route.ts`):** Users can soft-delete their accounts, which cancels their subscription and deactivates their profile.
- **Onboarding (`components/OnboardingTour.tsx`):** First-time users are guided through a basic onboarding tour.

## User Experience Goals

- **Clean and Intuitive UI:** The application should have a modern, easy-to-navigate user interface.
- **Seamless Authentication:** User login and signup processes should be smooth and efficient.
- **Clear Subscription Management:** Users should easily understand their subscription status and manage their plans.
- **Informative Dashboard:** The dashboard should provide a clear and helpful overview of relevant metrics.
- **Responsive and Accessible:** The application should be responsive across devices and accessible to users with disabilities.
- **Reliable and Secure:** The application should be stable, secure, and protect user data.
- **Engaging Landing Page:** The landing page should effectively communicate the value proposition and encourage user signup.
