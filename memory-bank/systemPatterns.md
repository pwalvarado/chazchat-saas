# System Patterns

## System Architecture

```mermaid
graph LR
    subgraph Next.js App
        PAGES[Pages Directory] --> COMPONENTS[Components Directory]
        PAGES --> CONTEXTS[Contexts Directory]
        PAGES --> HOOKS[Hooks Directory]
        PAGES --> CONFIG[Config Directory]
        PAGES --> UTILS[Utils Directory]
        API_ROUTES[API Routes Directory] --> UTILS
        AUTH_ROUTES[Auth Routes Directory] --> CONTEXTS
        DASHBOARD_PAGE[Dashboard Page] --> COMPONENTS
        LOGIN_PAGE[Login Page] --> COMPONENTS
        PAY_PAGE[Pay Page] --> COMPONENTS
        PROFILE_PAGE[Profile Page] --> COMPONENTS
        RESET_PASSWORD_PAGE[Reset Password Page] --> COMPONENTS
        UPDATE_PASSWORD_PAGE[Update Password Page] --> COMPONENTS
        VERIFY_EMAIL_PAGE[Verify Email Page] --> COMPONENTS
        LANDING_PAGE[Landing Page] --> COMPONENTS
    end
    
    subgraph Supabase
        SUPABASE_AUTH[Supabase Auth]
        SUPABASE_DB[Supabase Database]
    end

    subgraph Stripe
        STRIPE_PAYMENTS[Stripe Payments]
        STRIPE_WEBHOOKS[Stripe Webhooks]
    end

    COMPONENTS --> CONTEXTS
    HOOKS --> CONTEXTS
    API_ROUTES --> STRIPE_PAYMENTS
    API_ROUTES --> SUPABASE_ADMIN[Supabase Admin]
    AUTH_ROUTES --> SUPABASE_AUTH
    DASHBOARD_PAGE --> SUPABASE_DB
    PROFILE_PAGE --> SUPABASE_DB
    PAY_PAGE --> STRIPE_PAYMENTS
    STRIPE_WEBHOOKS --> SUPABASE_DB
    CONTEXTS --> SUPABASE_AUTH
    UTILS --> SUPABASE
    UTILS --> POSTHOG[PostHog Analytics]
    PAGES --> POSTHOG
```

- **Next.js App:** The frontend is built with Next.js, utilizing its Pages Router for routing and server-side rendering. Key directories include:
    - `app/`: Contains page views, API routes, and authentication routes.
    - `components/`: Reusable UI components.
    - `contexts/`: React contexts for managing authentication and other global states.
    - `hooks/`: Custom React hooks for reusable logic.
    - `config/`: Configuration files, such as API endpoints.
    - `utils/`: Utility functions and helpers.
    - `public/`: Static assets.
    - `types/`: TypeScript type definitions.

- **Supabase:** Provides backend services:
    - **Supabase Auth:** Handles user authentication and authorization.
    - **Supabase Database:** PostgreSQL database for storing user data, subscriptions, and other application data.

- **Stripe:** Handles payment processing and subscription management:
    - **Stripe Payments:** Integrated for handling subscription purchases.
    - **Stripe Webhooks:** Used to receive real-time updates on subscription events and synchronize data with the Supabase database.

- **PostHog Analytics:** Integrated for tracking user events and page views.

## Key Technical Decisions

- **Next.js for Frontend:** Chosen for its server-side rendering capabilities, routing, and developer experience.
- **Supabase for Backend:** Selected for its ease of use, authentication, database, and serverless functions.
- **Stripe for Payments:** Integrated for its robust payment processing and subscription management features.
- **Tailwind CSS for Styling:** Used for rapid UI development and consistent styling.
- **React Context for State Management:** Employed for managing authentication state and other global application states.
- **API Routes for Backend Logic:** Next.js API routes are used to handle server-side logic, Stripe interactions, and database updates.

## Design Patterns in Use

- **Component-Based Architecture:** The frontend is built using reusable React components, promoting modularity and maintainability.
- **Context API for Global State:** React Context API is used to manage global states like authentication, making it accessible throughout the application.
- **Hooks for Reusable Logic:** Custom React hooks are used to extract and reuse component logic, improving code organization and readability.
- **API Routes for Backend Endpoints:** Next.js API routes follow the API Endpoint pattern, providing a structured way to handle backend logic and API interactions.
- **Webhook Pattern for Stripe Events:** Stripe webhooks are used to implement the Webhook pattern, enabling real-time updates and asynchronous processing of payment events.

## Component Relationships

- **Pages and Components:** Pages in the `app/` directory compose and utilize components from the `components/` directory to build the user interface.
- **Contexts and Components/Pages:** Contexts in the `contexts/` directory provide global state and functionalities (e.g., `AuthContext`) to components and pages, enabling them to access authentication status and user data.
- **Hooks and Components/Pages:** Hooks in the `hooks/` directory provide reusable logic to components and pages, such as fetching subscription status (`useSubscription`) or trial status (`useTrialStatus`).
- **API Routes and Utils/Supabase/Stripe:** API routes in the `app/api/` directory use utility functions in the `utils/` directory and the Supabase and Stripe clients to interact with the backend services and handle server-side logic.
- **Workflows:** Workflows are orchestrated across pages, components, contexts, hooks, API routes, Supabase, and Stripe to implement user signup/login, subscription purchase/cancellation, password reset, and other key functionalities, as described in `docs/workflows.md`.
- **Configuration:** Configuration settings in `config/api.ts` are used throughout the application to define API endpoints and base URLs, ensuring consistent access to backend services.
- **Types:** TypeScript types defined in the `types/` directory are used across the frontend and backend to ensure type safety and improve code maintainability.
