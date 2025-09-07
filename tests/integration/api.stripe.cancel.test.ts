import { describe, it, expect, vi } from 'vitest'
import { POST } from '@/app/api/stripe/cancel/route'
import { NextResponse } from 'next/server'

vi.stubEnv('STRIPE_SECRET_KEY', 'sk_test')

vi.mock('stripe', () => {
  class Stripe {
    subscriptions = {
      retrieve: vi.fn(async (id: string) => ({ id, status: 'active', current_period_end: Math.floor(Date.now()/1000) + 3600 })),
      update: vi.fn(async (_id: string, _args: any) => ({ current_period_end: Math.floor(Date.now()/1000) + 3600 })),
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
  return new Request('http://localhost/api/stripe/cancel', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', origin: 'http://localhost:3000' },
    body: JSON.stringify(body)
  }) as any
}

describe('POST /api/stripe/cancel', () => {
  it('returns success on valid subscription', async () => {
    const res = (await POST(makeRequest({ subscriptionId: 'sub_123' }))) as NextResponse
    const json = await res.json()
    expect(res.status).toBe(200)
    expect(json.status).toBe('success')
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe('http://localhost:3000')
  })

  it('returns 400 when missing subscriptionId', async () => {
    const res = (await POST(makeRequest({}))) as NextResponse
    expect(res.status).toBe(400)
  })
})
