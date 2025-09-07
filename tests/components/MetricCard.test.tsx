import { render, screen } from '@testing-library/react'
import { MetricCard } from '@/components/MetricCard'

describe('MetricCard', () => {
  const mockIcon = <div data-testid="test-icon">📊</div>

  it('renders number, label, and icon correctly', () => {
    render(
      <MetricCard 
        number="42" 
        label="Test Metric" 
        icon={mockIcon} 
      />
    )

    expect(screen.getByText('42')).toBeInTheDocument()
    expect(screen.getByText('Test Metric')).toBeInTheDocument()
    expect(screen.getByTestId('test-icon')).toBeInTheDocument()
  })

  it('applies correct CSS classes to container', () => {
    const { container } = render(
      <MetricCard 
        number="100" 
        label="Users" 
        icon={mockIcon} 
      />
    )

    const cardContainer = container.firstChild as HTMLElement
    expect(cardContainer).toHaveClass('bg-slate-50', 'rounded-lg', 'p-4')
  })

  it('applies correct CSS classes to number', () => {
    render(
      <MetricCard 
        number="999" 
        label="Downloads" 
        icon={mockIcon} 
      />
    )

    const numberElement = screen.getByText('999')
    expect(numberElement).toHaveClass('text-2xl', 'font-bold', 'text-slate-900')
  })

  it('applies correct CSS classes to label', () => {
    render(
      <MetricCard 
        number="50" 
        label="Active Users" 
        icon={mockIcon} 
      />
    )

    const labelElement = screen.getByText('Active Users')
    expect(labelElement).toHaveClass('text-sm', 'text-slate-600')
  })

  it('centers icon and text content', () => {
    const { container } = render(
      <MetricCard 
        number="25" 
        label="Projects" 
        icon={mockIcon} 
      />
    )

    // Check icon container has centering classes
    const iconContainer = container.querySelector('.flex.justify-center.mb-2')
    expect(iconContainer).toBeInTheDocument()

    // Check text container has centering classes
    const textContainer = container.querySelector('.text-center')
    expect(textContainer).toBeInTheDocument()
  })

  it('handles different number formats', () => {
    render(
      <MetricCard 
        number="1,234" 
        label="Revenue" 
        icon={mockIcon} 
      />
    )

    expect(screen.getByText('1,234')).toBeInTheDocument()
  })

  it('handles long labels', () => {
    render(
      <MetricCard 
        number="5" 
        label="Very Long Label That Might Wrap" 
        icon={mockIcon} 
      />
    )

    expect(screen.getByText('Very Long Label That Might Wrap')).toBeInTheDocument()
  })

  it('matches snapshot', () => {
    const { container } = render(
      <MetricCard 
        number="42" 
        label="Test Metric" 
        icon={mockIcon} 
      />
    )
    expect(container.firstChild).toMatchSnapshot()
  })
})
