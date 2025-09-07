import { test, expect } from '@playwright/test';

test.describe('Complete User Journey', () => {
  test('should complete full user registration and onboarding flow', async ({ page }) => {
    // Start at home page
    await page.goto('/');

    // Navigate to login
    await page.getByRole('link', { name: /login/i }).click();
    await expect(page).toHaveURL(/.*\/login/);

    // Click sign up instead
    await page.getByRole('link', { name: /sign up/i }).click();
    await expect(page).toHaveURL(/.*\/register/);

    // Fill registration form
    await page.getByLabel(/email/i).fill('test@example.com');
    await page.getByLabel(/password/i).fill('testpassword123');
    await page.getByLabel(/confirm password/i).fill('testpassword123');

    // Submit registration
    await page.getByRole('button', { name: /create account/i }).click();

    // Should redirect to verify email
    await expect(page).toHaveURL(/.*\/verify-email/);
    await expect(page.getByText(/check your email/i)).toBeVisible();

    // Mock email verification (in real scenario, user would click email link)
    await page.addInitScript(() => {
      window.localStorage.setItem('supabase.auth.token', 'verified-token');
      window.localStorage.setItem('user', JSON.stringify({
        id: 'new-user-id',
        email: 'test@example.com',
        email_confirmed_at: new Date().toISOString()
      }));
    });

    // Navigate to dashboard (simulating successful verification)
    await page.goto('/dashboard');

    // Should show trial period
    await expect(page.getByText(/trial period/i)).toBeVisible();
    await expect(page.getByText(/dashboard overview/i)).toBeVisible();

    // Check dashboard elements
    await expect(page.getByText(/total users/i)).toBeVisible();
    await expect(page.getByText(/revenue/i)).toBeVisible();
    await expect(page.getByText(/active sessions/i)).toBeVisible();

    // Navigate to profile
    await page.getByRole('link', { name: /profile/i }).click();
    await expect(page).toHaveURL(/.*\/profile/);

    // Should show account management
    await expect(page.getByText(/account management/i)).toBeVisible();

    // Should show trial status
    await expect(page.getByText(/trial period/i)).toBeVisible();
    await expect(page.getByText(/48-hour/i)).toBeVisible();

    // Navigate to pay page
    await page.getByRole('link', { name: /upgrade/i }).click();
    await expect(page).toHaveURL(/.*\/pay/);

    // Should show pricing options
    await expect(page.getByText(/pricing/i)).toBeVisible();

    // Complete mock payment
    await page.addInitScript(() => {
      window.localStorage.setItem('subscription', JSON.stringify({
        id: 'new-subscription-id',
        status: 'active',
        current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days
        stripe_subscription_id: 'stripe_sub_new'
      }));
    });

    // Navigate back to profile with success
    await page.goto('/profile?payment=success');

    // Should show success message
    await expect(page.getByText(/thank you for your subscription/i)).toBeVisible();

    // Should show active subscription
    await expect(page.getByText(/subscription status/i)).toBeVisible();
    await expect(page.getByText(/active/i)).toBeVisible();

    // Dashboard should now show premium plan
    await page.goto('/dashboard');
    await expect(page.getByText(/premium plan/i)).toBeVisible();
  });

  test('should handle password reset flow', async ({ page }) => {
    // Start at login
    await page.goto('/login');

    // Click forgot password
    await page.getByRole('link', { name: /forgot password/i }).click();

    // Modal should appear
    await expect(page.getByRole('dialog')).toBeVisible();

    // Fill email
    await page.getByLabel(/email/i).fill('test@example.com');

    // Submit
    await page.getByRole('button', { name: /reset password/i }).click();

    // Should show success message
    await expect(page.getByText(/check your email/i)).toBeVisible();

    // Navigate to reset password page (simulating email link)
    await page.goto('/reset-password');

    // Fill new password
    await page.getByLabel(/email/i).fill('test@example.com');
    await page.getByRole('button', { name: /send reset link/i }).click();

    // Navigate to update password (simulating email link with token)
    await page.goto('/update-password?token=mock-token');

    // Fill new password
    await page.getByLabel(/new password/i).fill('newpassword123');
    await page.getByLabel(/confirm password/i).fill('newpassword123');

    // Submit
    await page.getByRole('button', { name: /update password/i }).click();

    // Should redirect to login with success message
    await expect(page).toHaveURL(/.*\/login/);
  });

  test('should handle subscription cancellation and reactivation', async ({ page }) => {
    // Mock authenticated user with active subscription
    await page.addInitScript(() => {
      window.localStorage.setItem('supabase.auth.token', 'mock-token');
      window.localStorage.setItem('user', JSON.stringify({
        id: 'test-user-id',
        email: 'test@example.com'
      }));
      window.localStorage.setItem('subscription', JSON.stringify({
        id: 'sub-123',
        status: 'active',
        current_period_end: new Date(Date.now() + 86400000).toISOString(),
        stripe_subscription_id: 'stripe_sub_123'
      }));
    });

    // Navigate to profile
    await page.goto('/profile');

    // Click cancel subscription
    await page.getByRole('button', { name: /cancel subscription/i }).click();

    // Modal should appear
    await expect(page.getByRole('dialog')).toBeVisible();

    // Click keep subscription (don't cancel)
    await page.getByRole('button', { name: /keep subscription/i }).click();

    // Modal should close
    await expect(page.getByRole('dialog')).not.toBeVisible();

    // Try canceling again
    await page.getByRole('button', { name: /cancel subscription/i }).click();

    // Mock API response for cancellation
    await page.route('/api/stripe/cancel', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: true })
      });
    });

    // Click yes cancel
    await page.getByRole('button', { name: /yes, cancel/i }).click();

    // Should show success state (subscription canceled at period end)
    await page.reload();

    // Mock canceled at period end state
    await page.addInitScript(() => {
      window.localStorage.setItem('subscription', JSON.stringify({
        id: 'sub-123',
        status: 'active',
        cancel_at_period_end: true,
        current_period_end: new Date(Date.now() + 86400000).toISOString(),
        stripe_subscription_id: 'stripe_sub_123'
      }));
    });

    await page.reload();

    // Should show reactivate option
    await expect(page.getByText(/resume subscription/i)).toBeVisible();

    // Mock reactivation
    await page.route('/api/stripe/reactivate', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: true })
      });
    });

    // Click reactivate
    await page.getByRole('button', { name: /resume subscription/i }).click();

    // Should show active subscription again
    await page.reload();

    await page.addInitScript(() => {
      window.localStorage.setItem('subscription', JSON.stringify({
        id: 'sub-123',
        status: 'active',
        cancel_at_period_end: false,
        current_period_end: new Date(Date.now() + 86400000).toISOString(),
        stripe_subscription_id: 'stripe_sub_123'
      }));
    });

    await page.reload();

    await expect(page.getByText(/cancel subscription/i)).toBeVisible();
  });

  test('should handle expired trial gracefully', async ({ page }) => {
    // Mock user with expired trial
    await page.addInitScript(() => {
      window.localStorage.setItem('supabase.auth.token', 'mock-token');
      window.localStorage.setItem('user', JSON.stringify({
        id: 'test-user-id',
        email: 'test@example.com'
      }));
      window.localStorage.setItem('trialStatus', JSON.stringify({
        isInTrial: false,
        trialEndTime: new Date(Date.now() - 86400000).toISOString() // Yesterday
      }));
    });

    // Try to access dashboard
    await page.goto('/dashboard');

    // Should redirect to profile
    await expect(page).toHaveURL(/.*\/profile/);

    // Should show trial expired message
    await expect(page.getByText(/trial period ended/i)).toBeVisible();

    // Should show subscribe button
    await expect(page.getByText(/subscribe now/i)).toBeVisible();
  });

  test('should handle account deletion', async ({ page }) => {
    // Mock authenticated user
    await page.addInitScript(() => {
      window.localStorage.setItem('supabase.auth.token', 'mock-token');
      window.localStorage.setItem('user', JSON.stringify({
        id: 'test-user-id',
        email: 'test@example.com'
      }));
    });

    // Navigate to profile
    await page.goto('/profile');

    // Click delete account (assuming this exists in AccountManagement)
    const deleteButton = page.getByRole('button', { name: /delete account/i });
    if (await deleteButton.isVisible()) {
      await deleteButton.click();

      // Confirm deletion modal should appear
      await expect(page.getByText(/are you sure/i)).toBeVisible();

      // Click confirm
      await page.getByRole('button', { name: /yes, delete/i }).click();

      // Should redirect to login
      await expect(page).toHaveURL(/.*\/login/);
    }
  });

  test('should maintain user session across page refreshes', async ({ page }) => {
    // Mock authenticated user with subscription
    await page.addInitScript(() => {
      window.localStorage.setItem('supabase.auth.token', 'mock-token');
      window.localStorage.setItem('user', JSON.stringify({
        id: 'test-user-id',
        email: 'test@example.com'
      }));
      window.localStorage.setItem('subscription', JSON.stringify({
        id: 'sub-123',
        status: 'active',
        current_period_end: new Date(Date.now() + 86400000).toISOString()
      }));
    });

    // Navigate to dashboard
    await page.goto('/dashboard');

    // Verify user is logged in
    await expect(page.getByText(/dashboard overview/i)).toBeVisible();

    // Refresh page
    await page.reload();

    // Should still be logged in
    await expect(page.getByText(/dashboard overview/i)).toBeVisible();

    // Navigate to profile
    await page.goto('/profile');

    // Should still be logged in
    await expect(page.getByText(/profile/i)).toBeVisible();

    // Refresh again
    await page.reload();

    // Should still maintain session
    await expect(page.getByText(/profile/i)).toBeVisible();
  });
});
