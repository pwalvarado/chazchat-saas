import { render, screen } from '@testing-library/react'
import React from 'react'
import ProfilePage from '@/app/profile/page'

vi.stubEnv('NEXT_PUBLIC_STRIPE_BUTTON_ID', 'btn_1')
vi.stubEnv('NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY', 'pk_test')

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(''),
  useRouter: () => ({ replace: vi.fn(), push: vi.fn(), refresh: vi.fn() })
}))

vi.mock('@/hooks/useTrialStatus', () => ({ useTrialStatus: () => ({ isInTrial: true, trialEndTime: new Date().toISOString() }) }))
vi.mock('@/hooks/useSubscription', () => ({ useSubscription: () => ({ subscription: null, isLoading: false, syncWithStripe: vi.fn(), fetchSubscription: vi.fn() }) }))

vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: { id: 'u1', email: 'u@e.com' } }) }))

// avoid fetching real remote stripe script via StripeBuyButton
vi.mock('@/components/StripeBuyButton', () => ({ StripeBuyButton: () => <div>BUY</div> }))

vi.mock('react-error-boundary', () => ({ ErrorBoundary: ({ children }: any) => <>{children}</> }))

vi.mock('@/components/LoadingSpinner', () => ({ default: () => <div>Loading…</div> }))

describe('ProfilePage integration', () => {
  it('renders trial messaging and buy button', () => {
    render(<ProfilePage />)
    expect(screen.getByText(/Profile/i)).toBeInTheDocument()
    expect(screen.getByText(/trial period/i)).toBeInTheDocument()
    expect(screen.getByText('BUY')).toBeInTheDocument()
  })
})
