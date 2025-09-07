import { render, screen, waitFor } from '@testing-library/react';
import { useSearchParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import ResetPasswordPage from '@/app/reset-password/page';
import { describe, it, expect, beforeEach, vi } from 'vitest';

// Mocks
vi.mock('next/navigation', () => ({
  ...require('next/navigation'),
  useSearchParams: vi.fn(),
}));

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: vi.fn(),
}));

const mockUseSearchParams = useSearchParams as ReturnType<typeof vi.fn>;
const mockUseAuth = useAuth as ReturnType<typeof vi.fn>;

describe('Reset Password Page Flow', () => {
  const mockResetPasswordForEmail = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    mockUseAuth.mockReturnValue({
      supabase: {
        auth: {
          resetPasswordForEmail: mockResetPasswordForEmail,
        },
      },
    });
  });

  it('should display an invalid request message if no email is provided', () => {
    mockUseSearchParams.mockReturnValue(new URLSearchParams());
    render(<ResetPasswordPage />);
    expect(screen.getByText('Invalid Request')).toBeInTheDocument();
    expect(screen.getByText('No email address provided. Please try the reset password link again.')).toBeInTheDocument();
  });

  it('should call resetPasswordForEmail and show success message when email is provided', async () => {
    const email = 'test@example.com';
    mockUseSearchParams.mockReturnValue(new URLSearchParams(`email=${email}`));
    mockResetPasswordForEmail.mockResolvedValue({ error: null });

    render(<ResetPasswordPage />);
    expect(screen.getByTestId('reset-email-message')).toHaveTextContent(`Sending reset link to: ${email}`);

    await waitFor(() => {
      expect(mockResetPasswordForEmail).toHaveBeenCalledWith(email, {
        redirectTo: `${window.location.origin}/update-password#`,
      });
    });

    await waitFor(() => {
      expect(screen.getByText('Reset link has been sent to your email address. Please check your inbox.')).toBeInTheDocument();
    });
  });

  it('should call resetPasswordForEmail and show an error message on failure', async () => {
    const email = 'fail@example.com';
    const errorMessage = 'Failed to send reset email';
    mockUseSearchParams.mockReturnValue(new URLSearchParams(`email=${email}`));
    mockResetPasswordForEmail.mockResolvedValue({ error: new Error(errorMessage) });

    render(<ResetPasswordPage />);
    expect(screen.getByTestId('reset-email-message')).toHaveTextContent(`Sending reset link to: ${email}`);
 
    await waitFor(() => {
      expect(mockResetPasswordForEmail).toHaveBeenCalledWith(email, {
        redirectTo: `${window.location.origin}/update-password#`,
      });
    });

    await waitFor(() => {
      expect(screen.getByText(errorMessage)).toBeInTheDocument();
      expect(screen.getByText('Try again')).toBeInTheDocument();
    });
  });
});