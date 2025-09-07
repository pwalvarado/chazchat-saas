# Tech Context

## Technologies Used

- **Frontend Framework:** Next.js 14 (React framework for building web applications)
- **UI Library:** Tailwind CSS (utility-first CSS framework)
- **Authentication:** Supabase Auth (user authentication and authorization service)
- **Database:** Supabase PostgreSQL (cloud-based PostgreSQL database)
- **Payment Processing:** Stripe Payments (payment gateway and subscription management)
- **Analytics:** PostHog (product analytics platform)
- **JavaScript Runtime:** Node.js (server-side JavaScript runtime)
- **Package Manager:** npm (Node package manager)
- **Language:** TypeScript (strongly typed superset of JavaScript)

## Development Setup

1. **Install Node.js and npm:** Ensure Node.js and npm are installed on your development machine. You can download them from [nodejs.org](https://nodejs.org/).
2. **Clone the repository:** Clone the project repository from GitHub or your preferred Git hosting service.
   ```bash
   git clone <repository_url>
   cd chazchat-web
   ```
3. **Install dependencies:** Navigate to the project directory and install the required npm packages.
   ```bash
   npm install
   ```
4. **Set up environment variables:**
    - Create a `.env.local` file in the project root.
    - Copy the contents of `.env.example` to `.env.local` and fill in the required environment variables:
      - `NEXT_PUBLIC_SUPABASE_URL`: Your Supabase project URL.
      - `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Your Supabase project anon key.
      - `SUPABASE_SERVICE_ROLE_KEY`: Your Supabase project service role key (for `supabase-admin.ts`).
      - `STRIPE_SECRET_KEY`: Your Stripe secret key.
      - `STRIPE_PUBLISHABLE_KEY`: Your Stripe publishable key.
      - `POSTHOG_API_KEY`: Your PostHog API key (optional).
      - `POSTHOG_HOST`: Your PostHog host URL (optional).
      - `NEXT_PUBLIC_API_URL` (optional): Base URL for the API (defaults to `http://localhost:8080`).
      - `NEXT_PUBLIC_WS_URL` (optional): Base URL for WebSocket (defaults to `ws://localhost:8080`).

5. **Run the development server:** Start the Next.js development server.
   ```bash
   npm run dev
   ```
   The application should be accessible at `http://localhost:3000`.

## Technical Constraints

- **Serverless Functions:** API routes and webhook handlers are implemented as Next.js API routes, which are serverless functions. Consider cold starts and execution limits of serverless functions.
- **Supabase Limits:** Be aware of Supabase free tier limits for database storage, bandwidth, and function invocations if using the free tier.
- **Stripe API Limits:** Stripe API rate limits may apply if the application handles a large number of transactions. Implement proper error handling and retry mechanisms.
- **Browser Compatibility:** Ensure compatibility with modern web browsers. Test on major browsers (Chrome, Firefox, Safari, Edge).
- **Security Headers:** Security headers are configured in `next.config.ts` to enhance application security. Review and adjust them as needed.

## Dependencies

- **npm Packages:** Project dependencies are managed using npm and listed in `package.json`. Key dependencies include:
    - `@supabase/auth-helpers-nextjs`: Supabase Auth helpers for Next.js.
    - `@supabase/supabase-js`: Supabase JavaScript client library.
    - `@stripe/stripe-js`: Stripe JavaScript client library.
    - `stripe`: Stripe Node.js library for server-side API interactions.
    - `posthog-js/react`: PostHog React integration library.
    - `react`: React UI library.
    - `react-dom`: React DOM library.
    - `next`: Next.js framework.
    - `tailwindcss`: Tailwind CSS framework.
    - `postcss`: CSS post-processing tool.
    - `autoprefixer`: CSS vendor prefixing tool.
    - `eslint`: JavaScript/TypeScript linter.
    - `eslint-config-next`: Next.js ESLint configuration.
    - `typescript`: TypeScript compiler.
    - ... (and other dependencies listed in `package.json`)

- **External Services:**
    - **Supabase:** Backend-as-a-service provider for authentication, database, and serverless functions.
    - **Stripe:** Payment processing and subscription management service.
    - **PostHog:** Product analytics service (optional).
