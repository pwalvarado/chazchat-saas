import { trackEvent, identifyUser } from '@/utils/analytics'

// Mock console.error para evitar logs durante las pruebas
const mockConsoleError = vi.spyOn(console, 'error').mockImplementation(() => {})

describe('analytics utilities (simple tests)', () => {
  afterEach(() => {
    mockConsoleError.mockClear()
  })

  afterAll(() => {
    mockConsoleError.mockRestore()
  })

  describe('trackEvent', () => {
    it('should not throw when called with event name', () => {
      expect(() => trackEvent('test_event')).not.toThrow()
    })

    it('should not throw when called with event name and properties', () => {
      const properties = { userId: '123', action: 'click' }
      expect(() => trackEvent('test_event', properties)).not.toThrow()
    })

    it('should be a function', () => {
      expect(typeof trackEvent).toBe('function')
    })
  })

  describe('identifyUser', () => {
    it('should not throw when called with userId', () => {
      expect(() => identifyUser('user123')).not.toThrow()
    })

    it('should not throw when called with userId and properties', () => {
      const properties = { email: 'test@example.com', plan: 'pro' }
      expect(() => identifyUser('user123', properties)).not.toThrow()
    })

    it('should be a function', () => {
      expect(typeof identifyUser).toBe('function')
    })
  })
})
