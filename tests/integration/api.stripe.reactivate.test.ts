import { describe, it, expect, vi } from 'vitest'
import { POST } from '@/app/api/stripe/reactivate/route'
import { NextResponse } from 'next/server'

vi.stubEnv('STRIPE_SECRET_KEY', 'sk_test')

vi.mock('stripe', () => {
  class Stripe {
    subscriptions = {
      retrieve: vi.fn(async (id: string) => ({ id, status: 'active', cancel_at_period_end: true, current_period_end: Math.floor(Date.now()/1000) + 3600 })),
      update: vi.fn(async (_id: string, args: any) => ({ cancel_at_period_end: args.cancel_at_period_end })),
    }
  }
  return { default: Stripe }
})

vi.mock('@/utils/supabase-admin', () => ({
  supabaseAdmin: {
    from: () => ({ update: () => ({ eq: () => ({ error: null }) }) })
  }
}))

function makeRequest(body: any) {
  return new Request('http://localhost/api/stripe/reactivate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', origin: 'http://localhost:3000' },
    body: JSON.stringify(body)
  }) as any
}

describe('POST /api/stripe/reactivate', () => {
  it('reactivates when cancel_at_period_end is true', async () => {
    const res = (await POST(makeRequest({ subscriptionId: 'sub_123' }))) as NextResponse
    const json = await res.json()
    expect(res.status).toBe(200)
    expect(json.status).toBe('success')
  })
})
