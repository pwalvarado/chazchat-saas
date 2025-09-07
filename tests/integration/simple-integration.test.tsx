import { render, screen } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import DashboardPage from '@/app/dashboard/page';
import ProfilePage from '@/app/profile/page';

// Mock de los contextos y hooks principales
vi.mock('@/contexts/AuthContext', () => ({
  useAuth: vi.fn(),
  AuthProvider: ({ children }: any) => <div data-testid="auth-provider">{children}</div>,
}));

vi.mock('@/hooks/useSubscription', () => ({
  useSubscription: vi.fn(),
}));

vi.mock('@/hooks/useTrialStatus', () => ({
  useTrialStatus: vi.fn(),
}));

// Importar los mocks después de definirlos
import { useAuth } from '@/contexts/AuthContext';
import { useSubscription } from '@/hooks/useSubscription';
import { useTrialStatus } from '@/hooks/useTrialStatus';

const mockUseAuth = vi.mocked(useAuth);
const mockUseSubscription = vi.mocked(useSubscription);
const mockUseTrialStatus = vi.mocked(useTrialStatus);

// Mock de componentes complejos
vi.mock('@/components/AccountManagement', () => ({
  AccountManagement: () => <div data-testid="account-management">Account Management</div>,
}));

vi.mock('@/components/StripeBuyButton', () => ({
  StripeBuyButton: () => <button data-testid="stripe-buy-button">Buy Now</button>,
}));

vi.mock('@/components/LoadingSpinner', () => ({
  default: () => <div data-testid="loading-spinner">Loading...</div>,
}));

// Mock de next/navigation
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    refresh: vi.fn(),
  }),
  useSearchParams: () => ({
    get: vi.fn(() => null),
  }),
}));

// Mock de framer-motion
vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  },
}));

describe('Simple Integration Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    
    // Configuración por defecto de los mocks
    mockUseAuth.mockReturnValue({
      user: { id: 'test-user', email: 'test@example.com' },
      isSubscriber: true,
      isLoading: false,
    });

    mockUseSubscription.mockReturnValue({
      subscription: {
        id: 'sub-123',
        status: 'active',
        current_period_end: new Date(Date.now() + 86400000).toISOString(),
      },
      isLoading: false,
      fetchSubscription: vi.fn(),
    });

    mockUseTrialStatus.mockReturnValue({
      isInTrial: false,
      isLoading: false,
    });
  });

  describe('Dashboard Page', () => {
    it('debería renderizar correctamente con usuario autenticado', () => {
      render(<DashboardPage />);
      
      // Verificar que el dashboard se renderiza
      expect(screen.getByText('Dashboard Overview')).toBeInTheDocument();
    });

    it('debería mostrar loading cuando está cargando', () => {
      mockUseAuth.mockReturnValue({
        user: null,
        isSubscriber: false,
        isLoading: true,
      });

      render(<DashboardPage />);
      
      // El texto que aparece cuando está verificando acceso
      expect(screen.getByText('Verifying access...')).toBeInTheDocument();
    });
  });

  describe('Profile Page', () => {
    it('debería renderizar correctamente con usuario autenticado', () => {
      render(<ProfilePage />);
      
      // Verificar que el profile se renderiza
      expect(screen.getByText('Profile')).toBeInTheDocument();
    });

    it('debería mostrar account management component', () => {
      render(<ProfilePage />);
      
      expect(screen.getByTestId('account-management')).toBeInTheDocument();
    });
  });
});
