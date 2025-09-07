import { vi } from 'vitest';

export const createMockSupabaseClient = () => {
  const mockFrom = vi.fn(() => ({
    select: vi.fn(() => ({
      eq: vi.fn(() => ({
        in: vi.fn(() => ({
          order: vi.fn(() => ({
            maybeSingle: vi.fn(() => Promise.resolve({ data: null, error: null })),
            single: vi.fn(() => Promise.resolve({ data: null, error: null })),
          })),
        })),
      })),
      single: vi.fn(() => Promise.resolve({ data: null, error: null })),
      upsert: vi.fn(() => Promise.resolve({ data: null, error: null })),
      delete: vi.fn(() => Promise.resolve({ error: null })),
      update: vi.fn(() => Promise.resolve({ error: null })),
    })),
    insert: vi.fn(() => Promise.resolve({ data: null, error: null })),
    update: vi.fn(() => Promise.resolve({ error: null })),
    delete: vi.fn(() => Promise.resolve({ error: null })),
  }));

  const mockChannel = vi.fn(() => ({
    on: vi.fn(() => ({
      subscribe: vi.fn(),
    })),
    subscribe: vi.fn(),
    removeChannel: vi.fn(),
  }));

  return {
    from: mockFrom,
    channel: mockChannel,
    removeChannel: vi.fn(),
    auth: {
      getSession: vi.fn(() => Promise.resolve({
        data: { session: null },
        error: null
      })),
      onAuthStateChange: vi.fn(() => ({
        data: { subscription: { unsubscribe: vi.fn() } }
      })),
      signInWithOAuth: vi.fn(() => Promise.resolve({ error: null })),
      signInWithPassword: vi.fn(() => Promise.resolve({
        data: { user: { id: 'test-user' }, session: {} },
        error: null
      })),
      signUp: vi.fn(() => Promise.resolve({
        data: { user: { id: 'test-user' } },
        error: null
      })),
      signOut: vi.fn(() => Promise.resolve({ error: null })),
      updateUser: vi.fn(() => Promise.resolve({ error: null })),
      resetPasswordForEmail: vi.fn(() => Promise.resolve({ error: null })),
      admin: {
        deleteUser: vi.fn(() => Promise.resolve({ error: null })),
      },
    },
  };
};

export const createMockSupabaseQuery = (data: any = null, error: any = null) => ({
  select: vi.fn(() => ({
    eq: vi.fn(() => ({
      in: vi.fn(() => ({
        order: vi.fn(() => ({
          maybeSingle: vi.fn(() => Promise.resolve({ data, error })),
          single: vi.fn(() => Promise.resolve({ data, error })),
        })),
      })),
      single: vi.fn(() => Promise.resolve({ data, error })),
      maybeSingle: vi.fn(() => Promise.resolve({ data, error })),
    })),
    single: vi.fn(() => Promise.resolve({ data, error })),
    maybeSingle: vi.fn(() => Promise.resolve({ data, error })),
  })),
  insert: vi.fn(() => Promise.resolve({ data, error })),
  upsert: vi.fn(() => Promise.resolve({ data, error })),
  update: vi.fn(() => Promise.resolve({ data, error })),
  delete: vi.fn(() => Promise.resolve({ error })),
});
