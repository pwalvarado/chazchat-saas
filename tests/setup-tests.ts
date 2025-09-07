import '@testing-library/jest-dom'

// Setup environment variables for tests
process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://test.supabase.co'
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'test-anon-key'
process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-service-role-key'
process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY = 'pk_test_123'
process.env.NEXT_PUBLIC_STRIPE_BUTTON_ID = 'test-button-id'
process.env.STRIPE_SECRET_KEY = 'sk_test_123'
process.env.STRIPE_WEBHOOK_SECRET = 'whsec_test_123'
process.env.NEXT_PUBLIC_APP_URL = 'http://localhost:3000'
process.env.NEXT_PUBLIC_POSTHOG_KEY = 'test-posthog-key'
process.env.NEXT_PUBLIC_POSTHOG_HOST = 'https://app.posthog.com'

// Mock de localStorage para tests
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
}
global.localStorage = localStorageMock

// Mock de sessionStorage
const sessionStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
}
global.sessionStorage = sessionStorageMock

// Mock de window.location
delete global.window.location
global.window.location = {
  href: 'http://localhost:3000',
  pathname: '/',
  search: '',
  hash: '',
  origin: 'http://localhost:3000',
  hostname: 'localhost',
  port: '3000',
  protocol: 'http:',
  assign: vi.fn(),
  replace: vi.fn(),
  reload: vi.fn(),
} as any

// Mock de window.matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(), // deprecated
    removeListener: vi.fn(), // deprecated
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
})

// Polyfills for jsdom environment required by framer-motion and observers
class MockIntersectionObserver {
  constructor() {}
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() { return []; }
}

// @ts-ignore
global.IntersectionObserver = MockIntersectionObserver as any

// Mock de ResizeObserver
global.ResizeObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}))

// Mock de PostHog
vi.mock('posthog-js', () => ({
  default: {
    init: vi.fn(() => ({
      capture: vi.fn(),
      identify: vi.fn(),
      reset: vi.fn(),
      register: vi.fn(),
      unregister: vi.fn(),
      getFeatureFlag: vi.fn(),
      isFeatureEnabled: vi.fn(),
      reloadFeatureFlags: vi.fn(),
      onFeatureFlags: vi.fn(),
      getFeatureFlagPayload: vi.fn(),
      getFeatureFlagPayloads: vi.fn(),
      group: vi.fn(),
      getGroups: vi.fn(),
      setPersonProperties: vi.fn(),
      setPersonPropertiesForFlags: vi.fn(),
    })),
    capture: vi.fn(),
    identify: vi.fn(),
    reset: vi.fn(),
  },
}))

// Mock de fetch global - removido para evitar conflictos con Supabase
// Los tests individuales deben mockear fetch según sea necesario

// Mock de window.dispatchEvent
const originalDispatchEvent = window.dispatchEvent
window.dispatchEvent = vi.fn((event) => {
  // Llamar al dispatchEvent original para mantener compatibilidad
  return originalDispatchEvent.call(window, event)
})

// Mock de console methods para reducir ruido en tests
const originalConsoleError = console.error
const originalConsoleWarn = console.warn

beforeAll(() => {
  console.error = vi.fn()
  console.warn = vi.fn()
})

afterAll(() => {
  console.error = originalConsoleError
  console.warn = originalConsoleWarn
})

// Cleanup después de cada test
afterEach(() => {
  vi.clearAllMocks()
  localStorageMock.clear()
  sessionStorageMock.clear()
})

