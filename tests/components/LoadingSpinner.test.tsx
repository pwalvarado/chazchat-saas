import { render, screen } from '@testing-library/react'
import LoadingSpinner from '@/components/LoadingSpinner'

describe('LoadingSpinner', () => {
  it('renders loading spinner correctly', () => {
    const { container } = render(<LoadingSpinner />)
    
    // Verificar que el contenedor principal existe
    const mainContainer = container.firstChild as HTMLElement
    expect(mainContainer).toBeInTheDocument()
    expect(mainContainer).toHaveClass('min-h-screen', 'flex', 'items-center', 'justify-center')
  })

  it('has correct spinner animation classes', () => {
    const { container } = render(<LoadingSpinner />)
    
    // Verificar que el spinner tiene las clases de animación correctas
    const mainContainer = container.firstChild as HTMLElement
    const spinner = mainContainer.firstChild as HTMLElement
    expect(spinner).toHaveClass('animate-spin', 'rounded-full', 'h-12', 'w-12', 'border-b-2', 'border-foreground')
  })

  it('matches snapshot', () => {
    const { container } = render(<LoadingSpinner />)
    expect(container.firstChild).toMatchSnapshot()
  })
})
