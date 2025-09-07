import { createMocks } from 'node-mocks-http';
import { GET as authCallbackHandler } from '@/app/auth/callback/route';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { NextResponse } from 'next/server';

// Mocking necessary modules
vi.mock('@supabase/auth-helpers-nextjs');
vi.mock('next/headers');
vi.mock('next/server');

const mockExchangeCodeForSession = vi.fn();

describe('Auth Callback Route Handler', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    const mockSupabaseClient = {
      auth: {
        exchangeCodeForSession: mockExchangeCodeForSession,
      },
    };
    (createRouteHandlerClient as vi.MockInstance<any, any>).mockReturnValue(mockSupabaseClient);

    (NextResponse.redirect as vi.MockInstance<any, any>).mockImplementation((url: URL) => {
      return {
        url: url.toString(),
        status: 302,
      } as any;
    });
  });

  it('should redirect to login if no code is present', async () => {
    const { req } = createMocks({
      method: 'GET',
      url: 'http://localhost/auth/callback',
    });

    await authCallbackHandler(req as any);

    expect(NextResponse.redirect).toHaveBeenCalledWith(new URL('http://localhost/login'));
  });

  it('should redirect to dashboard on successful auth with code', async () => {
    const mockCode = 'mock-auth-code';
    const { req } = createMocks({
      method: 'GET',
      url: `http://localhost/auth/callback?code=${mockCode}`,
    });

    mockExchangeCodeForSession.mockResolvedValue({ error: null });

    await authCallbackHandler(req as any);

    expect(mockExchangeCodeForSession).toHaveBeenCalledWith(mockCode);
    expect(NextResponse.redirect).toHaveBeenCalledWith(new URL('http://localhost/dashboard'));
  });

  it('should redirect to specified next URL on successful auth with code and next param', async () => {
    const mockCode = 'mock-auth-code';
    const mockNextUrl = '/profile';
    const { req } = createMocks({
      method: 'GET',
      url: `http://localhost/auth/callback?code=${mockCode}&next=${mockNextUrl}`,
    });

    mockExchangeCodeForSession.mockResolvedValue({ error: null });

    await authCallbackHandler(req as any);

    expect(mockExchangeCodeForSession).toHaveBeenCalledWith(mockCode);
    expect(NextResponse.redirect).toHaveBeenCalledWith(new URL(`http://localhost${mockNextUrl}`));
  });

  it('should redirect to login with error if exchangeCodeForSession fails', async () => {
    const mockCode = 'mock-auth-code';
    const { req } = createMocks({
      method: 'GET',
      url: `http://localhost/auth/callback?code=${mockCode}`,
    });

    const authError = new Error('Supabase auth failed');
    mockExchangeCodeForSession.mockResolvedValue({ error: authError });

    await authCallbackHandler(req as any);

    expect(mockExchangeCodeForSession).toHaveBeenCalledWith(mockCode);
    expect(NextResponse.redirect).toHaveBeenCalledWith(new URL('http://localhost/login?error=auth-failed'));
  });
});