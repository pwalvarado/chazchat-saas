import { Page } from '@playwright/test';

export class TestHelpers {
  constructor(private page: Page) {}

  /**
   * Mock authenticated user with optional subscription and trial status
   */
  async mockAuthenticatedUser(options: {
    userId?: string;
    email?: string;
    subscription?: any;
    trialStatus?: any;
  } = {}) {
    const {
      userId = 'test-user-id',
      email = 'test@example.com',
      subscription = null,
      trialStatus = { isInTrial: false, trialEndTime: null }
    } = options;

    await this.page.addInitScript((userData) => {
      window.localStorage.setItem('supabase.auth.token', 'mock-token');
      window.localStorage.setItem('user', JSON.stringify(userData.user));
      if (userData.subscription) {
        window.localStorage.setItem('subscription', JSON.stringify(userData.subscription));
      }
      window.localStorage.setItem('trialStatus', JSON.stringify(userData.trialStatus));
    }, { user: { id: userId, email }, subscription, trialStatus });
  }

  /**
   * Mock user with active trial
   */
  async mockTrialUser() {
    await this.mockAuthenticatedUser({
      trialStatus: {
        isInTrial: true,
        trialEndTime: new Date(Date.now() + 172800000).toISOString() // 2 days
      }
    });
  }

  /**
   * Mock user with active subscription
   */
  async mockSubscriberUser() {
    await this.mockAuthenticatedUser({
      subscription: {
        id: 'sub-123',
        status: 'active',
        current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        stripe_subscription_id: 'stripe_sub_123'
      }
    });
  }

  /**
   * Mock user with expired trial
   */
  async mockExpiredTrialUser() {
    await this.mockAuthenticatedUser({
      trialStatus: {
        isInTrial: false,
        trialEndTime: new Date(Date.now() - 86400000).toISOString() // Yesterday
      }
    });
  }

  /**
   * Mock user with canceled subscription
   */
  async mockCanceledSubscriptionUser() {
    await this.mockAuthenticatedUser({
      subscription: {
        id: 'sub-123',
        status: 'canceled',
        current_period_end: new Date(Date.now() + 86400000).toISOString(),
        stripe_subscription_id: 'stripe_sub_123'
      }
    });
  }

  /**
   * Mock user with subscription canceled at period end
   */
  async mockCancelAtPeriodEndUser() {
    await this.mockAuthenticatedUser({
      subscription: {
        id: 'sub-123',
        status: 'active',
        cancel_at_period_end: true,
        current_period_end: new Date(Date.now() + 86400000).toISOString(),
        stripe_subscription_id: 'stripe_sub_123'
      }
    });
  }

  /**
   * Clear all auth-related localStorage
   */
  async clearAuth() {
    await this.page.addInitScript(() => {
      window.localStorage.removeItem('supabase.auth.token');
      window.localStorage.removeItem('user');
      window.localStorage.removeItem('subscription');
      window.localStorage.removeItem('trialStatus');
    });
  }

  /**
   * Wait for page to be fully loaded with auth state
   */
  async waitForAuthState() {
    await this.page.waitForLoadState('networkidle');
    // Additional wait for auth context to initialize
    await this.page.waitForTimeout(1000);
  }

  /**
   * Fill login form and submit
   */
  async login(email: string = 'test@example.com', password: string = 'password123') {
    await this.page.getByLabel(/email/i).fill(email);
    await this.page.getByLabel(/password/i).fill(password);
    await this.page.getByRole('button', { name: /sign in/i }).click();
  }

  /**
   * Fill registration form and submit
   */
  async register(email: string = 'test@example.com', password: string = 'password123') {
    await this.page.getByLabel(/email/i).fill(email);
    await this.page.getByLabel(/password/i).fill(password);
    await this.page.getByLabel(/confirm password/i).fill(password);
    await this.page.getByRole('button', { name: /create account/i }).click();
  }

  /**
   * Navigate to page and wait for auth state
   */
  async goto(url: string) {
    await this.page.goto(url);
    await this.waitForAuthState();
  }

  /**
   * Mock API responses for testing
   */
  async mockApiResponse(url: string, response: any, status: number = 200) {
    await this.page.route(url, async route => {
      await route.fulfill({
        status,
        contentType: 'application/json',
        body: JSON.stringify(response)
      });
    });
  }

  /**
   * Mock Stripe API responses
   */
  async mockStripeApi(endpoint: string, response: any, status: number = 200) {
    await this.mockApiResponse(`/api/stripe/${endpoint}`, response, status);
  }

  /**
   * Mock Supabase API responses
   */
  async mockSupabaseApi(table: string, operation: string, response: any, status: number = 200) {
    await this.mockApiResponse(`/api/${table}/${operation}`, response, status);
  }

  /**
   * Take screenshot for debugging
   */
  async screenshot(name: string) {
    await this.page.screenshot({ path: `tests/e2e/screenshots/${name}.png` });
  }

  /**
   * Wait for loading states to complete
   */
  async waitForLoading() {
    await this.page.waitForSelector('[data-testid="loading-spinner"]', { state: 'hidden' });
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Check if user is on login page
   */
  async isOnLoginPage() {
    return await this.page.url().includes('/login');
  }

  /**
   * Check if user is authenticated (has dashboard access)
   */
  async isAuthenticated() {
    try {
      await this.page.waitForURL('**/dashboard', { timeout: 5000 });
      return true;
    } catch {
      return false;
    }
  }
}

/**
 * Create test helpers for a page
 */
export function createTestHelpers(page: Page) {
  return new TestHelpers(page);
}

/**
 * Common test data
 */
export const testData = {
  users: {
    regular: {
      id: 'user-regular',
      email: 'regular@example.com'
    },
    subscriber: {
      id: 'user-subscriber',
      email: 'subscriber@example.com'
    },
    trial: {
      id: 'user-trial',
      email: 'trial@example.com'
    },
    expiredTrial: {
      id: 'user-expired-trial',
      email: 'expired-trial@example.com'
    }
  },
  subscriptions: {
    active: {
      id: 'sub-active',
      status: 'active',
      current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      stripe_subscription_id: 'stripe_sub_active'
    },
    canceled: {
      id: 'sub-canceled',
      status: 'canceled',
      current_period_end: new Date(Date.now() + 86400000).toISOString(),
      stripe_subscription_id: 'stripe_sub_canceled'
    },
    cancelAtPeriodEnd: {
      id: 'sub-cancel-at-end',
      status: 'active',
      cancel_at_period_end: true,
      current_period_end: new Date(Date.now() + 86400000).toISOString(),
      stripe_subscription_id: 'stripe_sub_cancel_at_end'
    }
  },
  trials: {
    active: {
      isInTrial: true,
      trialEndTime: new Date(Date.now() + 172800000).toISOString() // 2 days
    },
    expired: {
      isInTrial: false,
      trialEndTime: new Date(Date.now() - 86400000).toISOString() // Yesterday
    },
    none: {
      isInTrial: false,
      trialEndTime: null
    }
  }
};
