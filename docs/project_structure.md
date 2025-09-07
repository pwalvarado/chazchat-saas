# Project Structure

This section outlines the project's directory and file structure.

```
.
├── .env.example
├── .eslintrc.json
├── .gitignore
├── eslint.config.mjs
├── initial_supabase_table_schema.sql
├── LICENSE
├── next.config.js
├── next.config.ts
├── package-lock.json
├── package.json
├── postcss.config.mjs
├── README.md
├── tailwind.config.ts
├── tsconfig.json
├── app/
│   ├── favicon-vercel.ico
│   ├── favicon.ico
│   ├── globals.css
│   ├── layout.tsx
│   ├── metadata.ts
│   ├── page.tsx
│   ├── api/
│   │   ├── stripe/
│   │   │   ├── cancel/
│   │   │   │   └── route.ts
│   │   │   ├── reactivate/
│   │   │   │   └── route.ts
│   │   │   ├── sync/
│   │   │   │   └── route.ts
│   │   │   ├── test/
│   │   │   │   └── route.ts
│   │   │   └── webhook/
│   │   │       └── route.ts
│   │   └── user/
│   │       └── delete/
│   │           └── route.ts
│   ├── auth/
│   │   └── callback/
│   │       └── route.ts
│   ├── dashboard/
│   │   └── page.tsx
│   ├── login/
│   │   └── page.tsx
│   ├── pay/
│   │   └── page.tsx
│   ├── profile/
│   │   └── page.tsx
│   ├── reset-password/
│   │   └── page.tsx
│   ├── update-password/
│   │   └── page.tsx
│   └── verify-email/
│       └── page.tsx
├── components/
│   ├── AccountManagement.tsx
│   ├── DemoWidget.tsx
│   ├── ForgotPasswordModal.tsx
│   ├── LoadingSpinner.tsx
│   ├── LoginForm.tsx
│   ├── MetricCard.tsx
│   ├── OnboardingTour.tsx
│   ├── PostHogErrorBoundary.tsx
│   ├── PostHogPageView.tsx
│   ├── PricingSection.tsx
│   ├── StripeBuyButton.tsx
│   ├── SubscriptionStatus.tsx
│   ├── TopBar.tsx
│   ├── TypewriterEffect.tsx
│   └── VideoModal.tsx
├── config/
│   └── api.ts
├── contexts/
│   ├── AuthContext.tsx
│   ├── PostHogContext.tsx
│   └── ProtectedRoute.tsx
├── docs/
│   ├── api_routes.md
│   ├── authentication.md
│   ├── components.md
│   ├── configuration.md
│   ├── index.md
│   ├── page_views.md
│   ├── potential_issues.md
│   ├── project_structure.md
│   ├── testing.md
│   ├── utilities.md
│   └── workflows.md
├── hooks/
│   ├── useSubscription.ts
│   └── useTrialStatus.ts
├── public/
│   ├── file.svg
│   ├── globe.svg
│   ├── Google-Logo.png
│   ├── next.svg
│   ├── vercel.svg
│   └── window.svg
├── types/
│   ├── stripe.d.ts
│   └── ValidateEntryTypes.ts
├── utils/
│   ├── analytics.ts
│   ├── cors.ts
│   ├── env.ts
│   ├── posthog.ts
│   ├── supabase-admin.ts
│   └── supabase.ts