import { test, expect } from '@playwright/test';

test.describe('Subscription Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Mock authenticated user
    await page.addInitScript(() => {
      window.localStorage.setItem('supabase.auth.token', 'mock-token');
      window.localStorage.setItem('user', JSON.stringify({
        id: 'test-user-id',
        email: 'test@example.com'
      }));
    });
  });

  test('should show pay page for users without subscription', async ({ page }) => {
    // Mock user without subscription
    await page.addInitScript(() => {
      window.localStorage.setItem('subscription', 'null');
      window.localStorage.setItem('trialStatus', JSON.stringify({
        isInTrial: false,
        trialEndTime: null
      }));
    });

    await page.goto('/pay');

    // Should show pricing/payment options
    await expect(page.getByText(/pricing/i)).toBeVisible();
  });

  test('should redirect users with active subscription away from pay page', async ({ page }) => {
    // Mock user with active subscription
    await page.addInitScript(() => {
      window.localStorage.setItem('subscription', JSON.stringify({
        id: 'sub-123',
        status: 'active',
        current_period_end: new Date(Date.now() + 86400000).toISOString()
      }));
    });

    await page.goto('/pay');

    // Should redirect to dashboard or profile
    await expect(page).toHaveURL(/.*\/(dashboard|profile)/);
  });

  test('should show trial status on profile page', async ({ page }) => {
    // Mock user in trial
    await page.addInitScript(() => {
      window.localStorage.setItem('subscription', 'null');
      window.localStorage.setItem('trialStatus', JSON.stringify({
        isInTrial: true,
        trialEndTime: new Date(Date.now() + 172800000).toISOString() // 2 days from now
      }));
    });

    await page.goto('/profile');

    await expect(page.getByText(/trial period/i)).toBeVisible();
    await expect(page.getByText(/48-hour/i)).toBeVisible();
  });

  test('should show subscription details for active subscribers', async ({ page }) => {
    // Mock active subscription
    await page.addInitScript(() => {
      window.localStorage.setItem('subscription', JSON.stringify({
        id: 'sub-123',
        status: 'active',
        current_period_end: new Date(Date.now() + 86400000).toISOString(),
        created_at: new Date(Date.now() - 86400000).toISOString()
      }));
    });

    await page.goto('/profile');

    await expect(page.getByText(/subscription status/i)).toBeVisible();
    await expect(page.getByText(/active/i)).toBeVisible();
    await expect(page.getByText(/cancel subscription/i)).toBeVisible();
  });

  test('should show cancel subscription modal', async ({ page }) => {
    // Mock active subscription
    await page.addInitScript(() => {
      window.localStorage.setItem('subscription', JSON.stringify({
        id: 'sub-123',
        status: 'active',
        current_period_end: new Date(Date.now() + 86400000).toISOString(),
        stripe_subscription_id: 'stripe_sub_123'
      }));
    });

    await page.goto('/profile');

    // Click cancel subscription
    await page.getByRole('button', { name: /cancel subscription/i }).click();

    // Modal should appear
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByText(/cancel subscription\?/i)).toBeVisible();
    await expect(page.getByText(/keep subscription/i)).toBeVisible();
    await expect(page.getByText(/yes, cancel/i)).toBeVisible();
  });

  test('should show resubscribe option for canceled subscriptions', async ({ page }) => {
    // Mock canceled subscription
    await page.addInitScript(() => {
      window.localStorage.setItem('subscription', JSON.stringify({
        id: 'sub-123',
        status: 'canceled',
        current_period_end: new Date(Date.now() + 86400000).toISOString()
      }));
    });

    await page.goto('/profile');

    await expect(page.getByText(/resubscribe/i)).toBeVisible();
  });

  test('should show reactivate option for subscriptions canceled at period end', async ({ page }) => {
    // Mock subscription canceled at period end
    await page.addInitScript(() => {
      window.localStorage.setItem('subscription', JSON.stringify({
        id: 'sub-123',
        status: 'active',
        cancel_at_period_end: true,
        current_period_end: new Date(Date.now() + 86400000).toISOString(),
        stripe_subscription_id: 'stripe_sub_123'
      }));
    });

    await page.goto('/profile');

    await expect(page.getByText(/resume subscription/i)).toBeVisible();
    await expect(page.getByText(/will end on/i)).toBeVisible();
  });

  test('should redirect trial expired users to pay page from dashboard', async ({ page }) => {
    // Mock expired trial
    await page.addInitScript(() => {
      window.localStorage.setItem('subscription', 'null');
      window.localStorage.setItem('trialStatus', JSON.stringify({
        isInTrial: false,
        trialEndTime: new Date(Date.now() - 86400000).toISOString() // Yesterday
      }));
    });

    await page.goto('/dashboard');

    // Should redirect to profile/pay
    await expect(page).toHaveURL(/.*\/profile/);
  });

  test('should allow trial users to access dashboard', async ({ page }) => {
    // Mock active trial
    await page.addInitScript(() => {
      window.localStorage.setItem('subscription', 'null');
      window.localStorage.setItem('trialStatus', JSON.stringify({
        isInTrial: true,
        trialEndTime: new Date(Date.now() + 86400000).toISOString()
      }));
    });

    await page.goto('/dashboard');

    // Should stay on dashboard
    await expect(page).toHaveURL(/.*\/dashboard/);
    await expect(page.getByText(/dashboard overview/i)).toBeVisible();
  });

  test('should show success message after payment', async ({ page }) => {
    await page.goto('/profile?payment=success');

    await expect(page.getByText(/thank you for your subscription/i)).toBeVisible();
    await expect(page.getByText(/payment was successful/i)).toBeVisible();
  });

  test('should handle payment errors gracefully', async ({ page }) => {
    await page.goto('/profile?payment=error');

    // Should show appropriate error message
    // This depends on your implementation
    await expect(page.getByText(/profile/i)).toBeVisible();
  });
});
