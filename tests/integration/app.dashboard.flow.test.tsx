import { render, screen } from '@testing-library/react'
import React from 'react'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import DashboardPage from '@/app/dashboard/page'

const replace = vi.fn()
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace }) }))

vi.mock('framer-motion', () => ({ motion: { div: (props: any) => <div {...props} /> } }))

describe('Dashboard integration', () => {
  beforeEach(() => replace.mockReset())
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://example.com')
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', 'anon')

  it('redirects to /profile if no subscription and no trial', async () => {
    vi.resetModules()
    vi.doMock('@/hooks/useSubscription', () => ({ useSubscription: () => ({ subscription: null, isLoading: false, fetchSubscription: vi.fn() }) }))
    vi.doMock('@/hooks/useTrialStatus', () => ({ useTrialStatus: () => ({ isInTrial: false, isLoading: false }) }))
    vi.doMock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: { id: 'u1' }, isSubscriber: false, isLoading: false }) }))
    const Page = (await import('@/app/dashboard/page')).default
    render(<Page />)
    expect(replace).toHaveBeenCalledWith('/profile')
  })

  it('renders dashboard when trial active', async () => {
    vi.resetModules()
    vi.doMock('@/hooks/useSubscription', () => ({ useSubscription: () => ({ subscription: null, isLoading: false, fetchSubscription: vi.fn() }) }))
    vi.doMock('@/hooks/useTrialStatus', () => ({ useTrialStatus: () => ({ isInTrial: true, isLoading: false }) }))
    vi.doMock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: { id: 'u1' }, isSubscriber: false, isLoading: false }) }))
    const Page = (await import('@/app/dashboard/page')).default
    render(<Page />)
    expect(screen.getByText(/Dashboard Overview/i)).toBeInTheDocument()
  })
})
