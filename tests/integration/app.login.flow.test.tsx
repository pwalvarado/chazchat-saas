import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import React from 'react'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import LoginPage from '@/app/login/page'

vi.mock('next/image', () => ({ default: (props: any) => <img {...props} /> }))

const replace = vi.fn()
vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace, push: vi.fn() })
}))

describe('LoginPage integration', () => {
  beforeEach(() => {
    replace.mockReset()
  })

  it('redirects to /dashboard if user exists', async () => {
    vi.doMock('@/contexts/AuthContext', () => ({
      useAuth: () => ({ user: { id: 'u1' } })
    }))
    const Page = (await import('@/app/login/page')).default
    render(<Page />)
    await waitFor(() => expect(replace).toHaveBeenCalledWith('/dashboard'))
  })

  it('signs in with email and redirects', async () => {
    const signInWithEmail = vi.fn().mockResolvedValue(undefined)
    vi.resetModules()
    vi.doMock('@/contexts/AuthContext', () => ({
      useAuth: () => ({ user: null, signInWithEmail, signUpWithEmail: vi.fn(), signInWithGoogle: vi.fn() })
    }))
    const Page = (await import('@/app/login/page')).default
    render(<Page />)

    fireEvent.change(screen.getByPlaceholderText(/email/i), { target: { value: 'a@b.com' } })
    fireEvent.change(screen.getByPlaceholderText(/password/i), { target: { value: 'secret' } })
    fireEvent.click(screen.getByRole('button', { name: /sign in with email/i }))

    await waitFor(() => expect(signInWithEmail).toHaveBeenCalled())
    await waitFor(() => expect(replace).toHaveBeenCalledWith('/dashboard'))
  })

  it('signs up and redirects to verify-email if email unconfirmed', async () => {
    const signUpWithEmail = vi.fn().mockResolvedValue({ data: { user: { email_confirmed_at: null } }, error: null })
    vi.resetModules()
    vi.doMock('@/contexts/AuthContext', () => ({
      useAuth: () => ({ user: null, signInWithEmail: vi.fn(), signUpWithEmail, signInWithGoogle: vi.fn() })
    }))
    const Page = (await import('@/app/login/page')).default
    render(<Page />)

    fireEvent.click(screen.getByRole('button', { name: /need an account\? sign up/i }))
    fireEvent.change(screen.getByPlaceholderText(/email/i), { target: { value: 'a@b.com' } })
    fireEvent.change(screen.getByPlaceholderText(/password/i), { target: { value: 'secret' } })
    fireEvent.click(screen.getByRole('button', { name: /sign up with email/i }))

    await waitFor(() => expect(signUpWithEmail).toHaveBeenCalled())
    await waitFor(() => expect(replace).toHaveBeenCalledWith(expect.stringContaining('/verify-email')))
  })
})
