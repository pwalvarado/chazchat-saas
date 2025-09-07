import { render, screen } from '@testing-library/react'
import { DemoWidget } from '@/components/DemoWidget'

describe('DemoWidget', () => {
  it('renders demo widget with correct structure', () => {
    render(<DemoWidget />)
    
    // Verificar el título
    expect(screen.getByRole('heading', { name: /try it out/i })).toBeInTheDocument()
    
    // Verificar las etiquetas
    expect(screen.getByText('Sample Feedback')).toBeInTheDocument()
    expect(screen.getByText('Generated Code')).toBeInTheDocument()
    
    // Verificar el textarea
    const textarea = screen.getByPlaceholderText('Paste user feedback here...')
    expect(textarea).toBeInTheDocument()
    expect(textarea).toHaveAttribute('rows', '3')
    
    // Verificar el botón
    expect(screen.getByRole('button', { name: /generate code/i })).toBeInTheDocument()
  })

  it('has correct CSS classes for styling', () => {
    render(<DemoWidget />)
    
    const container = screen.getByRole('heading').closest('div')
    expect(container).toHaveClass('bg-white', 'rounded-xl', 'shadow-xl', 'p-6')
  })

  it('textarea has correct styling classes', () => {
    render(<DemoWidget />)
    
    const textarea = screen.getByPlaceholderText('Paste user feedback here...')
    expect(textarea).toHaveClass('w-full', 'p-3', 'border', 'border-slate-200', 'rounded-lg')
  })

  it('button has correct styling classes', () => {
    render(<DemoWidget />)
    
    const button = screen.getByRole('button', { name: /generate code/i })
    expect(button).toHaveClass(
      'w-full', 
      'py-2', 
      'bg-primary', 
      'hover:bg-primary-dark', 
      'text-white', 
      'rounded-lg', 
      'transition-colors'
    )
  })

  it('matches snapshot', () => {
    const { container } = render(<DemoWidget />)
    expect(container.firstChild).toMatchSnapshot()
  })
})
