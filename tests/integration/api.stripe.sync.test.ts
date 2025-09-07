import { describe, it, expect, vi } from 'vitest'
import { POST } from '@/app/api/stripe/sync/route'
import { NextResponse } from 'next/server'

vi.stubEnv('STRIPE_SECRET_KEY', 'sk_test')

vi.mock('stripe', () => {
  class Stripe {
    customers = { retrieve: vi.fn(async () => ({ id: 'cus_1', metadata: { user_id: 'u1' } })) }
    subscriptions = {
      retrieve: vi.fn(async (id: string) => ({
        id,
        status: 'active',
        cancel_at_period_end: false,
        current_period_end: Math.floor(Date.now()/1000) + 3600,
        customer: 'cus_1',
        items: { data: [{ price: { id: 'price_1' } }] },
      })),
    }
  }
  return { default: Stripe }
})

vi.mock('@/utils/supabase-admin', () => ({
  supabaseAdmin: {
    from: () => ({
      select: () => ({ eq: () => ({ single: () => ({ data: null, error: { code: 'PGRST116' } }) }) }),
      insert: () => ({ error: null }),
      update: () => ({ eq: () => ({ error: null }) }),
    })
  }
}))

function makeRequest(body: any) {
  return new Request('http://localhost/api/stripe/sync', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', origin: 'http://localhost:3000' },
    body: JSON.stringify(body)
  }) as any
}

describe('POST /api/stripe/sync', () => {
  it('creates subscription when not existing', async () => {
    const res = (await POST(makeRequest({ subscriptionId: 'sub_123' }))) as NextResponse
    const json = await res.json()
    expect(res.status).toBe(200)
    expect(json.status).toBe('success')
  })
})
