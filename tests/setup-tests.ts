import '@testing-library/jest-dom'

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

