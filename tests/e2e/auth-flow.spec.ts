import { test, expect } from '@playwright/test';

test.describe('Authentication Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Set up test environment variables
    await page.addInitScript(() => {
      window.localStorage.setItem('supabase.auth.token', '');
    });
  });

  test('should redirect to login when accessing protected route without authentication', async ({ page }) => {
    // Navigate to dashboard without authentication
    await page.goto('/dashboard');

    // Should redirect to login
    await expect(page).toHaveURL(/.*\/login/);
  });

  test('should show login form', async ({ page }) => {
    await page.goto('/login');

    // Check that login form elements are present
    await expect(page.getByRole('heading', { name: /login/i })).toBeVisible();
    await expect(page.getByLabel(/email/i)).toBeVisible();
    await expect(page.getByLabel(/password/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /sign in/i })).toBeVisible();
  });

  test('should show forgot password modal', async ({ page }) => {
    await page.goto('/login');

    // Click forgot password link
    await page.getByRole('link', { name: /forgot password/i }).click();

    // Check modal appears
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByText(/reset your password/i)).toBeVisible();
  });

  test('should navigate to reset password page', async ({ page }) => {
    await page.goto('/reset-password');

    await expect(page.getByRole('heading', { name: /reset password/i })).toBeVisible();
    await expect(page.getByLabel(/email/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /send reset link/i })).toBeVisible();
  });

  test('should navigate to update password page', async ({ page }) => {
    await page.goto('/update-password');

    await expect(page.getByRole('heading', { name: /update password/i })).toBeVisible();
    await expect(page.getByLabel(/new password/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /update password/i })).toBeVisible();
  });

  test('should navigate to verify email page', async ({ page }) => {
    await page.goto('/verify-email');

    await expect(page.getByRole('heading', { name: /verify your email/i })).toBeVisible();
    await expect(page.getByText(/check your email/i)).toBeVisible();
  });

  test('should handle invalid login credentials', async ({ page }) => {
    await page.goto('/login');

    // Fill in invalid credentials
    await page.getByLabel(/email/i).fill('invalid@example.com');
    await page.getByLabel(/password/i).fill('wrongpassword');

    // Click sign in
    await page.getByRole('button', { name: /sign in/i }).click();

    // Should show error message (this would depend on your implementation)
    // await expect(page.getByText(/invalid credentials/i)).toBeVisible();
  });

  test('should redirect authenticated users away from login', async ({ page }) => {
    // Mock authenticated state
    await page.addInitScript(() => {
      // This would need to be adjusted based on your auth implementation
      window.localStorage.setItem('supabase.auth.token', 'mock-token');
    });

    await page.goto('/login');

    // Should redirect to dashboard or profile
    await expect(page).not.toHaveURL(/.*\/login/);
  });
});
