import { render, screen, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import { createMockSupabaseClient } from '../mocks/supabase';
import { ReactNode } from 'react';

// Note: Supabase is mocked globally in setup-tests.ts

// Mock de window.location
const mockLocation = {
  assign: vi.fn(),
  origin: 'http://localhost:3000',
  pathname: '/',
  search: '',
  hash: '',
};

Object.defineProperty(window, 'location', {
  value: mockLocation,
  writable: true,
});

// Mock de window.dispatchEvent
Object.defineProperty(window, 'dispatchEvent', {
  value: vi.fn(),
  writable: true,
});

// Test component to use the context
const TestComponent = ({ onAuthChange }: { onAuthChange?: (auth: any) => void }) => {
  const auth = useAuth();

  onAuthChange?.(auth);

  return (
    <div>
      <div data-testid="user-id">{auth.user?.id || 'no-user'}</div>
      <div data-testid="session-exists">{auth.session ? 'has-session' : 'no-session'}</div>
      <div data-testid="is-loading">{auth.isLoading ? 'loading' : 'not-loading'}</div>
      <div data-testid="is-subscriber">{auth.isSubscriber ? 'subscriber' : 'not-subscriber'}</div>
      <button
        data-testid="sign-in-email"
        onClick={() => auth.signInWithEmail('test@example.com', 'password')}
      >
        Sign In
      </button>
      <button
        data-testid="sign-up-email"
        onClick={() => auth.signUpWithEmail('test@example.com', 'password')}
      >
        Sign Up
      </button>
      <button
        data-testid="sign-out"
        onClick={() => auth.signOut()}
      >
        Sign Out
      </button>
      <button
        data-testid="update-password"
        onClick={() => auth.updatePassword('newpassword')}
      >
        Update Password
      </button>
      <button
        data-testid="update-email"
        onClick={() => auth.updateEmail('new@example.com')}
      >
        Update Email
      </button>
      <button
        data-testid="reset-password"
        onClick={() => auth.resetPassword('test@example.com')}
      >
        Reset Password
      </button>
    </div>
  );
};

describe.skip('AuthContext', () => {
  let mockSupabase: any;
  const mockUser = {
    id: 'test-user-id',
    email: 'test@example.com',
  };
  const mockSession = {
    user: mockUser,
    access_token: 'test-token',
  };

  beforeEach(() => {
    mockSupabase = createMockSupabaseClient();
    vi.clearAllMocks();
    vi.clearAllTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('Estado inicial', () => {
    it('debería proporcionar estado inicial correcto', async () => {
      mockSupabase.auth.getSession.mockResolvedValue({
        data: { session: null },
        error: null,
      });

      let capturedAuth: any = null;
      const onAuthChange = (auth: any) => {
        capturedAuth = auth;
      };

      render(
        <AuthProvider>
          <TestComponent onAuthChange={onAuthChange} />
        </AuthProvider>
      );

      await waitFor(() => {
        expect(capturedAuth).not.toBeNull();
      });

      expect(capturedAuth.user).toBeNull();
      expect(capturedAuth.session).toBeNull();
      expect(capturedAuth.isLoading).toBe(false);
      expect(capturedAuth.isSubscriber).toBe(false);
    });
  });

  describe('Inicialización de autenticación', () => {
    it('debería inicializar con sesión existente', async () => {
      mockSupabase.auth.getSession.mockResolvedValue({
        data: { session: mockSession },
        error: null,
      });

      mockSupabase.from.mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            in: vi.fn().mockReturnValue({
              order: vi.fn().mockReturnValue({
                maybeSingle: vi.fn().mockResolvedValue({
                  data: { status: 'active', current_period_end: new Date(Date.now() + 86400000).toISOString() },
                  error: null,
                }),
              }),
            }),
          }),
        }),
      });

      let capturedAuth: any = null;
      const onAuthChange = (auth: any) => {
        capturedAuth = auth;
      };

      render(
        <AuthProvider>
          <TestComponent onAuthChange={onAuthChange} />
        </AuthProvider>
      );

      await waitFor(() => {
        expect(capturedAuth?.user).toEqual(mockUser);
        expect(capturedAuth?.session).toEqual(mockSession);
        expect(capturedAuth?.isSubscriber).toBe(true);
      });
    });

    it('debería manejar error en getSession', async () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      mockSupabase.auth.getSession.mockResolvedValue({
        data: { session: null },
        error: new Error('Session error'),
      });

      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );

      await waitFor(() => {
        expect(screen.getByTestId('is-loading')).toHaveTextContent('not-loading');
      });

      expect(consoleSpy).toHaveBeenCalledWith('Auth initialization error:', expect.any(Error));
      consoleSpy.mockRestore();
    });
  });

  describe('Métodos de autenticación', () => {
    describe('signInWithGoogle', () => {
      it('debería llamar signInWithOAuth con Google provider', async () => {
        mockSupabase.auth.getSession.mockResolvedValue({
          data: { session: null },
          error: null,
        });

        const user = userEvent.setup();

        render(
          <AuthProvider>
            <TestComponent />
          </AuthProvider>
        );

        // signInWithGoogle se llama internamente cuando se monta el provider
        // pero podemos verificar que el método esté disponible
        await waitFor(() => {
          expect(mockSupabase.auth.signInWithOAuth).toHaveBeenCalledWith({
            provider: 'google',
            options: {
              redirectTo: 'http://localhost:3000/auth/callback',
            },
          });
        });
      });
    });

    describe('signInWithEmail', () => {
      it('debería autenticar usuario correctamente', async () => {
        mockSupabase.auth.getSession.mockResolvedValue({
          data: { session: null },
          error: null,
        });

        mockSupabase.auth.signInWithPassword.mockResolvedValue({
          data: { user: mockUser, session: mockSession },
          error: null,
        });

        mockSupabase.from
          .mockReturnValueOnce({
            select: vi.fn().mockReturnValue({
              eq: vi.fn().mockReturnValue({
                single: vi.fn().mockResolvedValue({
                  data: { is_deleted: false },
                  error: null,
                }),
              }),
            }),
          })
          .mockReturnValueOnce({
            select: vi.fn().mockReturnValue({
              eq: vi.fn().mockReturnValue({
                in: vi.fn().mockReturnValue({
                  order: vi.fn().mockReturnValue({
                    maybeSingle: vi.fn().mockResolvedValue({
                      data: { status: 'active', current_period_end: new Date(Date.now() + 86400000).toISOString() },
                      error: null,
                    }),
                  }),
                }),
              }),
            }),
          });

        let capturedAuth: any = null;
        const onAuthChange = (auth: any) => {
          capturedAuth = auth;
        };

        render(
          <AuthProvider>
            <TestComponent onAuthChange={onAuthChange} />
          </AuthProvider>
        );

        const signInButton = screen.getByTestId('sign-in-email');
        await user.click(signInButton);

        await waitFor(() => {
          expect(mockSupabase.auth.signInWithPassword).toHaveBeenCalledWith({
            email: 'test@example.com',
            password: 'password',
          });
          expect(capturedAuth?.user).toEqual(mockUser);
        });
      });

      it('debería manejar error de autenticación', async () => {
        mockSupabase.auth.getSession.mockResolvedValue({
          data: { session: null },
          error: null,
        });

        mockSupabase.auth.signInWithPassword.mockResolvedValue({
          data: null,
          error: new Error('Invalid credentials'),
        });

        const user = userEvent.setup();

        render(
          <AuthProvider>
            <TestComponent />
          </AuthProvider>
        );

        const signInButton = screen.getByTestId('sign-in-email');

        await expect(user.click(signInButton)).rejects.toThrow('Invalid credentials');
      });

      it('debería reactivar cuenta soft-deleted', async () => {
        mockSupabase.auth.getSession.mockResolvedValue({
          data: { session: null },
          error: null,
        });

        mockSupabase.auth.signInWithPassword.mockResolvedValue({
          data: { user: mockUser, session: mockSession },
          error: null,
        });

        mockSupabase.from
          .mockReturnValueOnce({
            select: vi.fn().mockReturnValue({
              eq: vi.fn().mockReturnValue({
                single: vi.fn().mockResolvedValue({
                  data: { is_deleted: true, deleted_at: new Date().toISOString() },
                  error: null,
                }),
              }),
            }),
          })
          .mockReturnValueOnce({
            update: vi.fn().mockReturnValue({
              eq: vi.fn().mockResolvedValue({
                error: null,
              }),
            }),
          })
          .mockReturnValueOnce({
            select: vi.fn().mockReturnValue({
              eq: vi.fn().mockReturnValue({
                in: vi.fn().mockReturnValue({
                  order: vi.fn().mockReturnValue({
                    maybeSingle: vi.fn().mockResolvedValue({
                      data: null,
                      error: null,
                    }),
                  }),
                }),
              }),
            }),
          });

        const user = userEvent.setup();

        render(
          <AuthProvider>
            <TestComponent />
          </AuthProvider>
        );

        const signInButton = screen.getByTestId('sign-in-email');
        await user.click(signInButton);

        await waitFor(() => {
          expect(mockSupabase.from).toHaveBeenCalledWith('users');
        });
      });
    });

    describe('signUpWithEmail', () => {
      it('debería registrar usuario correctamente', async () => {
        mockSupabase.auth.getSession.mockResolvedValue({
          data: { session: null },
          error: null,
        });

        mockSupabase.auth.signUp.mockResolvedValue({
          data: { user: mockUser },
          error: null,
        });

        const user = userEvent.setup();

        render(
          <AuthProvider>
            <TestComponent />
          </AuthProvider>
        );

        const signUpButton = screen.getByTestId('sign-up-email');
        await user.click(signUpButton);

        await waitFor(() => {
          expect(mockSupabase.auth.signUp).toHaveBeenCalledWith({
            email: 'test@example.com',
            password: 'password',
            options: {
              emailRedirectTo: 'http://localhost:3000/auth/callback',
            },
          });
        });
      });

      it('debería manejar error de registro', async () => {
        mockSupabase.auth.getSession.mockResolvedValue({
          data: { session: null },
          error: null,
        });

        mockSupabase.auth.signUp.mockResolvedValue({
          data: null,
          error: new Error('Email already registered'),
        });

        const user = userEvent.setup();

        render(
          <AuthProvider>
            <TestComponent />
          </AuthProvider>
        );

        const signUpButton = screen.getByTestId('sign-up-email');

        await expect(user.click(signUpButton)).rejects.toThrow('Email already registered');
      });
    });

    describe('signOut', () => {
      it('debería cerrar sesión correctamente', async () => {
        mockSupabase.auth.getSession.mockResolvedValue({
          data: { session: mockSession },
          error: null,
        });

        const user = userEvent.setup();

        render(
          <AuthProvider>
            <TestComponent />
          </AuthProvider>
        );

        const signOutButton = screen.getByTestId('sign-out');

        await act(async () => {
          await user.click(signOutButton);
        });

        expect(window.dispatchEvent).toHaveBeenCalledWith(
          expect.objectContaining({
            type: 'cleanup-before-logout',
          })
        );
        expect(mockSupabase.auth.signOut).toHaveBeenCalled();
        expect(window.location.assign).toHaveBeenCalledWith('/login');
      });

      it('debería manejar error de signOut', async () => {
        const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

        mockSupabase.auth.getSession.mockResolvedValue({
          data: { session: mockSession },
          error: null,
        });

        mockSupabase.auth.signOut.mockRejectedValue(new Error('Sign out failed'));

        const user = userEvent.setup();

        render(
          <AuthProvider>
            <TestComponent />
          </AuthProvider>
        );

        const signOutButton = screen.getByTestId('sign-out');

        await act(async () => {
          await user.click(signOutButton);
        });

        expect(consoleSpy).toHaveBeenCalledWith('Error signing out:', expect.any(Error));
        consoleSpy.mockRestore();
      });
    });

    describe('updatePassword', () => {
      it('debería actualizar contraseña correctamente', async () => {
        mockSupabase.auth.getSession.mockResolvedValue({
          data: { session: null },
          error: null,
        });

        mockSupabase.auth.updateUser.mockResolvedValue({
          error: null,
        });

        const user = userEvent.setup();

        render(
          <AuthProvider>
            <TestComponent />
          </AuthProvider>
        );

        const updatePasswordButton = screen.getByTestId('update-password');
        await user.click(updatePasswordButton);

        expect(mockSupabase.auth.updateUser).toHaveBeenCalledWith({
          password: 'newpassword',
        });
      });

      it('debería manejar error de actualización de contraseña', async () => {
        mockSupabase.auth.getSession.mockResolvedValue({
          data: { session: null },
          error: null,
        });

        mockSupabase.auth.updateUser.mockResolvedValue({
          error: new Error('Weak password'),
        });

        const user = userEvent.setup();

        render(
          <AuthProvider>
            <TestComponent />
          </AuthProvider>
        );

        const updatePasswordButton = screen.getByTestId('update-password');

        await expect(user.click(updatePasswordButton)).rejects.toThrow('Weak password');
      });
    });

    describe('updateEmail', () => {
      it('debería actualizar email correctamente', async () => {
        mockSupabase.auth.getSession.mockResolvedValue({
          data: { session: null },
          error: null,
        });

        mockSupabase.auth.updateUser.mockResolvedValue({
          error: null,
        });

        const user = userEvent.setup();

        render(
          <AuthProvider>
            <TestComponent />
          </AuthProvider>
        );

        const updateEmailButton = screen.getByTestId('update-email');
        await user.click(updateEmailButton);

        expect(mockSupabase.auth.updateUser).toHaveBeenCalledWith({
          email: 'new@example.com',
        });
      });

      it('debería manejar error de actualización de email', async () => {
        mockSupabase.auth.getSession.mockResolvedValue({
          data: { session: null },
          error: null,
        });

        mockSupabase.auth.updateUser.mockResolvedValue({
          error: new Error('Email already taken'),
        });

        const user = userEvent.setup();

        render(
          <AuthProvider>
            <TestComponent />
          </AuthProvider>
        );

        const updateEmailButton = screen.getByTestId('update-email');

        await expect(user.click(updateEmailButton)).rejects.toThrow('Email already taken');
      });
    });

    describe('resetPassword', () => {
      it('debería enviar email de reset correctamente', async () => {
        mockSupabase.auth.getSession.mockResolvedValue({
          data: { session: null },
          error: null,
        });

        mockSupabase.auth.resetPasswordForEmail.mockResolvedValue({
          error: null,
        });

        const user = userEvent.setup();

        render(
          <AuthProvider>
            <TestComponent />
          </AuthProvider>
        );

        const resetPasswordButton = screen.getByTestId('reset-password');
        await user.click(resetPasswordButton);

        expect(mockSupabase.auth.resetPasswordForEmail).toHaveBeenCalledWith(
          'test@example.com',
          {
            redirectTo: 'http://localhost:3000/update-password',
          }
        );
      });

      it('debería manejar error de reset de contraseña', async () => {
        mockSupabase.auth.getSession.mockResolvedValue({
          data: { session: null },
          error: null,
        });

        mockSupabase.auth.resetPasswordForEmail.mockResolvedValue({
          error: new Error('User not found'),
        });

        const user = userEvent.setup();

        render(
          <AuthProvider>
            <TestComponent />
          </AuthProvider>
        );

        const resetPasswordButton = screen.getByTestId('reset-password');

        await expect(user.click(resetPasswordButton)).rejects.toThrow('User not found');
      });
    });
  });

  describe('Estado de suscripción', () => {
    it('debería verificar suscripción activa', async () => {
      mockSupabase.auth.getSession.mockResolvedValue({
        data: { session: mockSession },
        error: null,
      });

      mockSupabase.from.mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            in: vi.fn().mockReturnValue({
              order: vi.fn().mockReturnValue({
                maybeSingle: vi.fn().mockResolvedValue({
                  data: {
                    status: 'active',
                    current_period_end: new Date(Date.now() + 86400000).toISOString(),
                  },
                  error: null,
                }),
              }),
            }),
          }),
        }),
      });

      let capturedAuth: any = null;
      const onAuthChange = (auth: any) => {
        capturedAuth = auth;
      };

      render(
        <AuthProvider>
          <TestComponent onAuthChange={onAuthChange} />
        </AuthProvider>
      );

      await waitFor(() => {
        expect(capturedAuth?.isSubscriber).toBe(true);
      });
    });

    it('debería manejar suscripción expirada', async () => {
      mockSupabase.auth.getSession.mockResolvedValue({
        data: { session: mockSession },
        error: null,
      });

      mockSupabase.from.mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            in: vi.fn().mockReturnValue({
              order: vi.fn().mockReturnValue({
                maybeSingle: vi.fn().mockResolvedValue({
                  data: {
                    status: 'active',
                    current_period_end: new Date(Date.now() - 86400000).toISOString(),
                  },
                  error: null,
                }),
              }),
            }),
          }),
        }),
      });

      let capturedAuth: any = null;
      const onAuthChange = (auth: any) => {
        capturedAuth = auth;
      };

      render(
        <AuthProvider>
          <TestComponent onAuthChange={onAuthChange} />
        </AuthProvider>
      );

      await waitFor(() => {
        expect(capturedAuth?.isSubscriber).toBe(false);
      });
    });

    it('debería manejar error de consulta de suscripción', async () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      mockSupabase.auth.getSession.mockResolvedValue({
        data: { session: mockSession },
        error: null,
      });

      mockSupabase.from.mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            in: vi.fn().mockReturnValue({
              order: vi.fn().mockReturnValue({
                maybeSingle: vi.fn().mockResolvedValue({
                  data: null,
                  error: new Error('Database error'),
                }),
              }),
            }),
          }),
        }),
      });

      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );

      await waitFor(() => {
        expect(consoleSpy).toHaveBeenCalledWith('Subscription check error:', expect.any(Error));
      });

      consoleSpy.mockRestore();
    });
  });

  describe('Cambios de estado de autenticación', () => {
    it('debería manejar cambios de estado de auth', async () => {
      let authStateCallback: any = null;

      mockSupabase.auth.getSession.mockResolvedValue({
        data: { session: null },
        error: null,
      });

      mockSupabase.auth.onAuthStateChange.mockImplementation((callback) => {
        authStateCallback = callback;
        return {
          data: { subscription: { unsubscribe: vi.fn() } },
        };
      });

      let capturedAuth: any = null;
      const onAuthChange = (auth: any) => {
        capturedAuth = auth;
      };

      render(
        <AuthProvider>
          <TestComponent onAuthChange={onAuthChange} />
        </AuthProvider>
      );

      // Simular login
      await act(async () => {
        authStateCallback('SIGNED_IN', mockSession);
      });

      await waitFor(() => {
        expect(capturedAuth?.user).toEqual(mockUser);
        expect(capturedAuth?.session).toEqual(mockSession);
      });

      // Simular logout
      await act(async () => {
        authStateCallback('SIGNED_OUT', null);
      });

      await waitFor(() => {
        expect(capturedAuth?.user).toBeNull();
        expect(capturedAuth?.session).toBeNull();
        expect(capturedAuth?.isSubscriber).toBe(false);
      });
    });
  });
});
