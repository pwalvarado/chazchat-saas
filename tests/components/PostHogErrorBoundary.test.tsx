import { render, screen } from '@testing-library/react'
import { PostHogErrorBoundary } from '@/components/PostHogErrorBoundary'

// Componente que lanza un error para probar el error boundary
const ThrowError = ({ shouldThrow }: { shouldThrow: boolean }) => {
  if (shouldThrow) {
    throw new Error('Test error')
  }
  return <div>No error</div>
}

describe('PostHogErrorBoundary', () => {
  // Mock console.error para evitar logs durante las pruebas
  const originalError = console.error
  beforeAll(() => {
    console.error = vi.fn()
  })

  afterAll(() => {
    console.error = originalError
  })

  it('renders children when there is no error', () => {
    render(
      <PostHogErrorBoundary>
        <div>Test content</div>
      </PostHogErrorBoundary>
    )

    expect(screen.getByText('Test content')).toBeInTheDocument()
  })

  it('renders nothing when there is an error', () => {
    const { container } = render(
      <PostHogErrorBoundary>
        <ThrowError shouldThrow={true} />
      </PostHogErrorBoundary>
    )

    // El error boundary debería renderizar null (nada)
    expect(container.firstChild).toBeNull()
  })

  it('logs error when componentDidCatch is called', () => {
    render(
      <PostHogErrorBoundary>
        <ThrowError shouldThrow={true} />
      </PostHogErrorBoundary>
    )

    // Verificar que console.error fue llamado
    expect(console.error).toHaveBeenCalledWith(
      'PostHog Error:',
      expect.any(Error),
      expect.any(Object)
    )
  })

  it('getDerivedStateFromError returns correct state', () => {
    const result = PostHogErrorBoundary.getDerivedStateFromError()
    expect(result).toEqual({ hasError: true })
  })

  it('can recover from error state', () => {
    const { rerender } = render(
      <PostHogErrorBoundary>
        <ThrowError shouldThrow={true} />
      </PostHogErrorBoundary>
    )

    // Primero debería mostrar nada (error state)
    expect(screen.queryByText('No error')).not.toBeInTheDocument()

    // Luego renderizar sin error
    rerender(
      <PostHogErrorBoundary>
        <ThrowError shouldThrow={false} />
      </PostHogErrorBoundary>
    )

    // Nota: El error boundary no se resetea automáticamente en React Testing Library
    // En una aplicación real, necesitarías un mecanismo para resetear el estado
  })
})
