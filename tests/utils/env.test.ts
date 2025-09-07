import { assertEnv, validateEnv } from '@/utils/env'

describe('env utilities', () => {
  const originalEnv = process.env

  beforeEach(() => {
    // Reset environment variables before each test
    vi.resetModules()
    process.env = { ...originalEnv }
  })

  afterAll(() => {
    process.env = originalEnv
  })

  describe('assertEnv', () => {
    it('should not throw when all required environment variables are present', () => {
      // Set all required environment variables
      process.env.NEXT_PUBLIC_SUPABASE_URL = 'test-url'
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'test-key'
      process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-service-key'
      process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY = 'test-stripe-key'
      process.env.NEXT_PUBLIC_STRIPE_BUTTON_ID = 'test-button-id'
      process.env.STRIPE_SECRET_KEY = 'test-stripe-secret'
      process.env.STRIPE_WEBHOOK_SECRET = 'test-webhook-secret'
      process.env.NEXT_PUBLIC_APP_URL = 'test-app-url'

      expect(() => assertEnv()).not.toThrow()
    })

    it('should throw error when NEXT_PUBLIC_SUPABASE_URL is missing', () => {
      delete process.env.NEXT_PUBLIC_SUPABASE_URL

      expect(() => assertEnv()).toThrow('Missing required environment variable: NEXT_PUBLIC_SUPABASE_URL')
    })

    it('should throw error when NEXT_PUBLIC_SUPABASE_ANON_KEY is missing', () => {
      process.env.NEXT_PUBLIC_SUPABASE_URL = 'test-url'
      delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

      expect(() => assertEnv()).toThrow('Missing required environment variable: NEXT_PUBLIC_SUPABASE_ANON_KEY')
    })

    it('should throw error when SUPABASE_SERVICE_ROLE_KEY is missing', () => {
      process.env.NEXT_PUBLIC_SUPABASE_URL = 'test-url'
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'test-key'
      delete process.env.SUPABASE_SERVICE_ROLE_KEY

      expect(() => assertEnv()).toThrow('Missing required environment variable: SUPABASE_SERVICE_ROLE_KEY')
    })

    it('should throw error when Stripe keys are missing', () => {
      process.env.NEXT_PUBLIC_SUPABASE_URL = 'test-url'
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'test-key'
      process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-service-key'
      delete process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY

      expect(() => assertEnv()).toThrow('Missing required environment variable: NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY')
    })

    it('should throw error when APP_URL is missing', () => {
      process.env.NEXT_PUBLIC_SUPABASE_URL = 'test-url'
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'test-key'
      process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-service-key'
      process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY = 'test-stripe-key'
      process.env.NEXT_PUBLIC_STRIPE_BUTTON_ID = 'test-button-id'
      process.env.STRIPE_SECRET_KEY = 'test-stripe-secret'
      process.env.STRIPE_WEBHOOK_SECRET = 'test-webhook-secret'
      delete process.env.NEXT_PUBLIC_APP_URL

      expect(() => assertEnv()).toThrow('Missing required environment variable: NEXT_PUBLIC_APP_URL')
    })
  })

  describe('validateEnv (alias)', () => {
    it('should be an alias for assertEnv', () => {
      expect(validateEnv).toBe(assertEnv)
    })

    it('should work the same as assertEnv', () => {
      delete process.env.NEXT_PUBLIC_SUPABASE_URL

      expect(() => validateEnv()).toThrow('Missing required environment variable: NEXT_PUBLIC_SUPABASE_URL')
    })
  })
})
