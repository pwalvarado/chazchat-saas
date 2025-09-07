# API Routes

This section analyzes the project's API routes and their functionalities.

## `app/api/stripe/cancel/route.ts`

This route handles the cancellation of a Stripe subscription. It expects a `subscriptionId` in the request body. It first retrieves the current subscription status from Stripe. If the subscription is already canceled, it returns success. If the subscription is active or trialing, it updates the subscription in Stripe to cancel at the end of the period and updates the corresponding subscription record in Supabase.

**Method:** `POST`

**Request Body:**

```json
{
  "subscriptionId": "string"
}
```

**Dependencies:**

-   `next/server`
-   `stripe`
-   `@/utils/supabase-admin`
-   `@/utils/cors`

## `app/api/stripe/reactivate/route.ts`

This route handles the reactivation of a previously canceled Stripe subscription. It expects a `subscriptionId` in the request body. It updates the subscription in Stripe to remove the `cancel_at_period_end` flag and updates the corresponding subscription record in Supabase.

**Method:** `POST`

**Request Body:**

```json
{
  "subscriptionId": "string"
}
```

**Dependencies:**

-   `next/server`
-   `stripe`
-   `@/utils/supabase-admin`
-   `@/utils/cors`

## `app/api/stripe/sync/route.ts`

This route synchronizes subscription data between Stripe and the Supabase database. It expects a `subscriptionId` in the request body. It retrieves the subscription details from Stripe and either updates the existing subscription record in Supabase or creates a new one if it doesn't exist.

**Method:** `POST`

**Request Body:**

```json
{
  "subscriptionId": "string"
}
```

**Dependencies:**

-   `next/server`
-   `stripe`
-   `@/utils/supabase-admin`
-   `@/utils/cors`

## `app/api/stripe/test/route.ts`

This route tests the connection to the Stripe API. It retrieves the balance from the Stripe account to verify that the API key is valid and the connection is working.

**Method:** `GET`

**Dependencies:**

-   `next/server`
-   `stripe`
-   `@/utils/cors`

## `app/api/stripe/webhook/route.ts`

This route handles Stripe webhook events. It listens for events related to checkout sessions and subscriptions, and updates the Supabase database accordingly. It handles duplicate subscription attempts by canceling the new subscription if the customer already has an active one. It uses a helper function `logWebhookEvent` for consistent logging. It also defines interfaces for stored data and uses maps (`checkoutSessionMap`, `pendingSubscriptions`) to temporarily store data for asynchronous processing.

**Method:** `POST`

**Handled Events:**

-   `checkout.session.completed`
-   `customer.subscription.created`
-   `customer.subscription.updated`
-   `customer.subscription.deleted`
-   `customer.subscription.pending_update_applied`
-   `customer.subscription.pending_update_expired`
-   `customer.subscription.trial_will_end`

**Dependencies:**

-   `next/server`
-   `stripe`
-   `@/utils/supabase-admin`
-   `@/utils/cors`

## `app/api/user/delete/route.ts`

This route handles the soft deletion of a user account. It expects a `userId` as a query parameter. It performs the following steps:

1.  Cancels any active Stripe subscriptions associated with the user.
2.  Soft deletes the user's profile in the `users` table by setting `deleted_at` and `is_deleted` fields.
3.  Marks any subscriptions associated with the user as canceled in the `subscriptions` table.

**Method:** `DELETE`

**Query Parameters:**

-   `userId`: (string) The ID of the user to delete.

**Dependencies:**

-   `next/server`
-   `stripe`
-   `@/utils/supabase-admin`
-   `@/utils/cors`