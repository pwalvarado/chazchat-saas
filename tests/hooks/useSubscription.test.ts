import { renderHook, act, waitFor } from '@testing-library/react';
import { useSubscription } from '@/hooks/useSubscription';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import { createMockSupabaseClient } from '../mocks/supabase';
import React from 'react';

// Mock de lodash debounce
vi.mock('lodash/debounce', () => ({
  default: vi.fn((fn) => fn),
}));

// Mock de fetch para el test
const mockFetch = vi.fn();
global.fetch = mockFetch;

// Mock del contexto de autenticación
vi.mock('@/contexts/AuthContext', () => ({
  useAuth: vi.fn(),
  AuthProvider: ({ children }: { children: React.ReactNode }) => React.createElement('div', null, children),
}));

// Importar el mock después de definirlo
import { useAuth } from '@/contexts/AuthContext';
const mockUseAuth = vi.mocked(useAuth);

describe('useSubscription', () => {
  let mockSupabase: any;
  let mockUser: any;
  
  const mockSubscription = {
    id: 'sub-123',
    user_id: 'test-user-id',
    status: 'active',
    stripe_customer_id: 'cus_123',
    stripe_subscription_id: 'sub_stripe_123',
    cancel_at_period_end: false,
    current_period_end: new Date(Date.now() + 86400000).toISOString(), // 1 día en el futuro
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  beforeEach(() => {
    mockSupabase = createMockSupabaseClient();
    mockUser = { id: 'test-user-id' };
    
    // Configurar el mock de useAuth
    mockUseAuth.mockReturnValue({
      user: mockUser,
      supabase: mockSupabase,
    });

    // Limpiar mocks
    vi.clearAllMocks();
    mockFetch.mockClear();
  });

  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
  });

  describe('Estado inicial', () => {
    it('debería retornar estado inicial correcto', () => {
      const { result } = renderHook(() => useSubscription());

      expect(result.current.subscription).toBeNull();
      expect(result.current.isLoading).toBe(true);
      expect(result.current.error).toBeNull();
    });
  });

  describe('Carga de suscripción', () => {
    it('debería cargar suscripción activa correctamente', async () => {
      // Mock de la respuesta de Supabase
      mockSupabase.from.mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            in: vi.fn().mockReturnValue({
              order: vi.fn().mockReturnValue({
                maybeSingle: vi.fn().mockResolvedValue({
                  data: mockSubscription,
                  error: null,
                }),
              }),
            }),
          }),
        }),
      });

      const { result } = renderHook(() => useSubscription());

      await waitFor(() => {
        expect(result.current.subscription).toEqual(mockSubscription);
        expect(result.current.isLoading).toBe(false);
        expect(result.current.error).toBeNull();
      }, { timeout: 3000 });
    });

    it('debería manejar suscripción expirada correctamente', async () => {
      const expiredSubscription = {
        ...mockSubscription,
        current_period_end: new Date(Date.now() - 86400000).toISOString(), // 1 día en el pasado
      };

      mockSupabase.from.mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            in: vi.fn().mockReturnValue({
              order: vi.fn().mockReturnValue({
                maybeSingle: vi.fn().mockResolvedValue({
                  data: expiredSubscription,
                  error: null,
                }),
              }),
            }),
          }),
        }),
      });

      const { result } = renderHook(() => useSubscription());

      // Esperar a que el hook procese la respuesta

      await waitFor(() => {
        expect(result.current.subscription).toBeNull();
        expect(result.current.isLoading).toBe(false);
      });
    });

    it('debería manejar errores de carga correctamente', async () => {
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

      const { result } = renderHook(() => useSubscription());

      // Esperar a que el hook procese la respuesta

      await waitFor(() => {
        expect(result.current.subscription).toBeNull();
        expect(result.current.isLoading).toBe(false);
        expect(result.current.error).toBe('Failed to load subscription');
      });
    });
  });

  describe('Cache de suscripción', () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    it.skip('debería usar cache cuando está disponible y válido', async () => {
      const cachedSubscription = { ...mockSubscription, id: 'cached-sub' };

      mockSupabase.from.mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            in: vi.fn().mockReturnValue({
              order: vi.fn().mockReturnValue({
                maybeSingle: vi.fn().mockResolvedValue({
                  data: mockSubscription,
                  error: null,
                }),
              }),
            }),
          }),
        }),
      });

      const { result, rerender } = renderHook(() => useSubscription());

      // Primera carga - debería hacer la consulta
      // Esperar a que el hook procese la respuesta

      await waitFor(() => {
        expect(result.current.subscription).toEqual(mockSubscription);
      });

      // Segunda carga - debería usar cache
      await act(async () => {
        rerender();
        await mockUseEffect();
      });

      // Solo debería haber hecho una consulta
      expect(mockSupabase.from).toHaveBeenCalledTimes(1);
    });

    it.skip('debería refrescar cache después del tiempo límite', async () => {
      mockSupabase.from.mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            in: vi.fn().mockReturnValue({
              order: vi.fn().mockReturnValue({
                maybeSingle: vi.fn().mockResolvedValue({
                  data: mockSubscription,
                  error: null,
                }),
              }),
            }),
          }),
        }),
      });

      const { result } = renderHook(() => useSubscription());

      // Primera carga
      // Esperar a que el hook procese la respuesta

      await waitFor(() => {
        expect(result.current.subscription).toEqual(mockSubscription);
      });

      // Avanzar tiempo más allá del límite de cache (30 segundos)
      await act(async () => {
        vi.advanceTimersByTime(31000);
        await mockUseEffect();
      });

      // Debería haber hecho dos consultas (cache expirado)
      expect(mockSupabase.from).toHaveBeenCalledTimes(2);
    });
  });

  describe('Sincronización con Stripe', () => {
    beforeEach(() => {
      vi.useFakeTimers();
      global.fetch = vi.fn();
    });

    afterEach(() => {
      vi.restoreAllMocks();
    });

    it.skip('debería sincronizar con Stripe cuando hay subscriptionId', async () => {
      (global.fetch as any).mockResolvedValue({
        ok: true,
        json: vi.fn().mockResolvedValue({}),
      });

      mockSupabase.from.mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            in: vi.fn().mockReturnValue({
              order: vi.fn().mockReturnValue({
                maybeSingle: vi.fn().mockResolvedValue({
                  data: mockSubscription,
                  error: null,
                }),
              }),
            }),
          }),
        }),
      });

      const { result } = renderHook(() => useSubscription());

      // Esperar a que el hook procese la respuesta

      // Avanzar tiempo para activar la sincronización automática
      await act(async () => {
        vi.advanceTimersByTime(1500); // Más de 1 segundo
      });

      expect(global.fetch).toHaveBeenCalledWith('/api/stripe/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subscriptionId: mockSubscription.stripe_subscription_id }),
      });
    });

    it.skip('debería manejar errores de sincronización correctamente', async () => {
      (global.fetch as any).mockResolvedValue({
        ok: false,
        json: vi.fn().mockResolvedValue({ details: 'Sync failed' }),
      });

      mockSupabase.from.mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            in: vi.fn().mockReturnValue({
              order: vi.fn().mockReturnValue({
                maybeSingle: vi.fn().mockResolvedValue({
                  data: mockSubscription,
                  error: null,
                }),
              }),
            }),
          }),
        }),
      });

      const { result } = renderHook(() => useSubscription());

      // Esperar a que el hook procese la respuesta

      await act(async () => {
        vi.advanceTimersByTime(1500);
      });

      await waitFor(() => {
        expect(result.current.error).toBe('Failed to sync with Stripe');
      });
    });

    it.skip('debería manejar reintentos de sincronización', async () => {
      let callCount = 0;
      (global.fetch as any).mockImplementation(() => {
        callCount++;
        if (callCount < 3) {
          return Promise.resolve({
            ok: false,
            json: vi.fn().mockResolvedValue({ details: 'Sync failed' }),
          });
        }
        return Promise.resolve({
          ok: true,
          json: vi.fn().mockResolvedValue({}),
        });
      });

      mockSupabase.from.mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            in: vi.fn().mockReturnValue({
              order: vi.fn().mockReturnValue({
                maybeSingle: vi.fn().mockResolvedValue({
                  data: mockSubscription,
                  error: null,
                }),
              }),
            }),
          }),
        }),
      });

      const { result } = renderHook(() => useSubscription());

      // Esperar a que el hook procese la respuesta

      // Primera sincronización fallida
      await act(async () => {
        vi.advanceTimersByTime(1500);
      });

      // Primera reintento
      await act(async () => {
        vi.advanceTimersByTime(30000); // 30 segundos de debounce
      });

      // Segunda reintento
      await act(async () => {
        vi.advanceTimersByTime(30000);
      });

      // Tercera reintento (debería tener éxito)
      await act(async () => {
        vi.advanceTimersByTime(30000);
      });

      expect(callCount).toBe(3);
      expect(result.current.error).toBeNull();
    });
  });

  describe('Real-time updates', () => {
    it('debería suscribirse a cambios en tiempo real', async () => {
      const mockChannel = {
        on: vi.fn().mockReturnThis(),
        subscribe: vi.fn(),
      };

      mockSupabase.channel.mockReturnValue(mockChannel);

      renderHook(() => useSubscription());

      // Esperar a que el hook procese la respuesta

      expect(mockSupabase.channel).toHaveBeenCalledWith('subscription_updates');
      expect(mockChannel.on).toHaveBeenCalledWith(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'subscriptions',
          filter: 'user_id=eq.test-user-id',
        },
        expect.any(Function)
      );
    });

    it.skip('debería actualizar suscripción cuando recibe cambios en tiempo real', async () => {
      const mockChannel = {
        on: vi.fn().mockImplementation((event, options, callback) => {
          // Simular recepción de actualización
          setTimeout(() => {
            callback({
              new: {
                ...mockSubscription,
                status: 'canceled',
              },
            });
          }, 100);
          return mockChannel;
        }),
        subscribe: vi.fn(),
        removeChannel: vi.fn(),
      };

      mockSupabase.channel.mockReturnValue(mockChannel);

      const { result } = renderHook(() => useSubscription());

      // Esperar a que el hook procese la respuesta

      // Esperar a que se procese el cambio en tiempo real
      await waitFor(() => {
        expect(result.current.subscription?.status).toBe('canceled');
      });
    });
  });

  describe('Funciones expuestas', () => {
    it('debería exponer función fetchSubscription', () => {
      const { result } = renderHook(() => useSubscription());

      expect(typeof result.current.fetchSubscription).toBe('function');
    });

    it('debería exponer función syncWithStripe', () => {
      const { result } = renderHook(() => useSubscription());

      expect(typeof result.current.syncWithStripe).toBe('function');
    });

    it('fetchSubscription debería refrescar los datos', async () => {
      mockSupabase.from.mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            in: vi.fn().mockReturnValue({
              order: vi.fn().mockReturnValue({
                maybeSingle: vi.fn().mockResolvedValue({
                  data: mockSubscription,
                  error: null,
                }),
              }),
            }),
          }),
        }),
      });

      const { result } = renderHook(() => useSubscription());

      await act(async () => {
        await result.current.fetchSubscription();
      });

      expect(result.current.subscription).toEqual(mockSubscription);
    });
  });
});
