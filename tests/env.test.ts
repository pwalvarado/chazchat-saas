import { describe, it, expect, vi } from 'vitest'
import { assertEnv } from '@/utils/env'

describe('env validation', () => {
  it('throws on missing required vars', () => {
    const original = { ...process.env }
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', '')
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', '')
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', '')
    vi.stubEnv('NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY', '')
    vi.stubEnv('NEXT_PUBLIC_STRIPE_BUTTON_ID', '')
    vi.stubEnv('STRIPE_SECRET_KEY', '')
    vi.stubEnv('STRIPE_WEBHOOK_SECRET', '')
    vi.stubEnv('NEXT_PUBLIC_APP_URL', '')

    expect(() => assertEnv()).toThrowError()

    process.env = original
  })

  it('passes with minimal valid vars', () => {
    const original = { ...process.env }
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://example.com')
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', 'anon')
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'service')
    vi.stubEnv('NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY', 'pk')
    vi.stubEnv('NEXT_PUBLIC_STRIPE_BUTTON_ID', 'btn')
    vi.stubEnv('STRIPE_SECRET_KEY', 'sk')
    vi.stubEnv('STRIPE_WEBHOOK_SECRET', 'whsec')
    vi.stubEnv('NEXT_PUBLIC_APP_URL', 'https://app.example.com')

    expect(() => assertEnv()).not.toThrow()

    process.env = original
  })
})
