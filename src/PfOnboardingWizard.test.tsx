import { render, screen, act, waitFor } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { PfOnboardingProvider } from './PfOnboardingProvider'
import { PfOnboardingWizard } from './PfOnboardingWizard'
import { useOnboarding } from './useOnboarding'

// Mock @plainfold/store
const mockStore = new Map<string, unknown>()

vi.mock('@plainfold/store', () => ({
  Settings: {
    get: vi.fn(async (key: string) => mockStore.get(key)),
    set: vi.fn(async (key: string, value: unknown) => {
      mockStore.set(key, value)
      return key
    }),
    remove: vi.fn(async (key: string) => {
      mockStore.delete(key)
    }),
  },
}))

const testSteps = [
  { title: 'Welcome', content: <p>Welcome to the app</p> },
  { title: 'Setup', content: <p>Configure your settings</p> },
  { title: 'Finish', content: <p>You are all set</p> },
]

function renderWizard(props?: { onComplete?: () => void }) {
  return render(
    <PfOnboardingProvider totalSteps={3}>
      <PfOnboardingWizard
        steps={testSteps}
        onComplete={props?.onComplete}
        data-testid="wizard"
      />
    </PfOnboardingProvider>
  )
}

describe('PfOnboardingWizard', () => {
  beforeEach(() => {
    mockStore.clear()
  })

  it('renders current step title and content', async () => {
    renderWizard()

    await waitFor(() => {
      expect(screen.getByText('Welcome')).toBeInTheDocument()
    })
    expect(screen.getByText('Welcome to the app')).toBeInTheDocument()
  })

  it('goNext advances to next step', async () => {
    renderWizard()

    await waitFor(() => {
      expect(screen.getByText('Welcome')).toBeInTheDocument()
    })

    await act(async () => {
      screen.getByTestId('wizard-next').click()
    })

    expect(screen.getByText('Setup')).toBeInTheDocument()
    expect(screen.getByText('Configure your settings')).toBeInTheDocument()
  })

  it('goBack returns to previous step', async () => {
    renderWizard()

    await waitFor(() => {
      expect(screen.getByText('Welcome')).toBeInTheDocument()
    })

    // Go to step 2
    await act(async () => {
      screen.getByTestId('wizard-next').click()
    })
    expect(screen.getByText('Setup')).toBeInTheDocument()

    // Go back
    await act(async () => {
      screen.getByTestId('wizard-back').click()
    })
    expect(screen.getByText('Welcome')).toBeInTheDocument()
  })

  it('does not show Back button on first step', async () => {
    renderWizard()

    await waitFor(() => {
      expect(screen.getByText('Welcome')).toBeInTheDocument()
    })

    expect(screen.queryByTestId('wizard-back')).not.toBeInTheDocument()
  })

  it('shows "Get Started" on last step', async () => {
    renderWizard()

    await waitFor(() => {
      expect(screen.getByText('Welcome')).toBeInTheDocument()
    })

    // Navigate to last step
    await act(async () => {
      screen.getByTestId('wizard-next').click()
    })
    await act(async () => {
      screen.getByTestId('wizard-next').click()
    })

    expect(screen.getByText('Finish')).toBeInTheDocument()
    expect(screen.getByTestId('wizard-next')).toHaveTextContent('Get Started')
  })

  it('calls complete and onComplete when finishing', async () => {
    const onComplete = vi.fn()
    renderWizard({ onComplete })

    await waitFor(() => {
      expect(screen.getByText('Welcome')).toBeInTheDocument()
    })

    // Navigate to last step
    await act(async () => {
      screen.getByTestId('wizard-next').click()
    })
    await act(async () => {
      screen.getByTestId('wizard-next').click()
    })

    // Click Get Started
    await act(async () => {
      screen.getByTestId('wizard-next').click()
    })

    expect(onComplete).toHaveBeenCalledTimes(1)
    expect(mockStore.get('pf:onboarding:completed')).toBe(true)
  })

  it('returns null when isCompleted is true', async () => {
    mockStore.set('pf:onboarding:completed', true)
    renderWizard()

    await waitFor(() => {
      // Wait for provider to load
      expect(screen.queryByTestId('wizard')).not.toBeInTheDocument()
    })
  })

  it('renders progress dots for each step', async () => {
    renderWizard()

    await waitFor(() => {
      expect(screen.getByTestId('wizard-dot-0')).toBeInTheDocument()
    })
    expect(screen.getByTestId('wizard-dot-1')).toBeInTheDocument()
    expect(screen.getByTestId('wizard-dot-2')).toBeInTheDocument()
  })
})

describe('useOnboarding', () => {
  beforeEach(() => {
    mockStore.clear()
  })

  it('returns context values', async () => {
    function Consumer() {
      const ctx = useOnboarding()
      return (
        <div>
          <span data-testid="has-complete">{typeof ctx.complete}</span>
          <span data-testid="has-reset">{typeof ctx.reset}</span>
          <span data-testid="has-goNext">{typeof ctx.goNext}</span>
          <span data-testid="has-goBack">{typeof ctx.goBack}</span>
          <span data-testid="has-goToStep">{typeof ctx.goToStep}</span>
          <span data-testid="current-step">{ctx.currentStep}</span>
          <span data-testid="total-steps">{ctx.totalSteps}</span>
          <span data-testid="is-completed">{String(ctx.isCompleted)}</span>
        </div>
      )
    }

    render(
      <PfOnboardingProvider totalSteps={3}>
        <Consumer />
      </PfOnboardingProvider>
    )

    await waitFor(() => {
      expect(screen.getByTestId('has-complete')).toHaveTextContent('function')
    })
    expect(screen.getByTestId('has-reset')).toHaveTextContent('function')
    expect(screen.getByTestId('has-goNext')).toHaveTextContent('function')
    expect(screen.getByTestId('has-goBack')).toHaveTextContent('function')
    expect(screen.getByTestId('has-goToStep')).toHaveTextContent('function')
    expect(screen.getByTestId('current-step')).toHaveTextContent('0')
    expect(screen.getByTestId('total-steps')).toHaveTextContent('3')
    expect(screen.getByTestId('is-completed')).toHaveTextContent('false')
  })

  it('throws when used outside provider', () => {
    function BadConsumer() {
      useOnboarding()
      return null
    }

    expect(() => render(<BadConsumer />)).toThrow(
      'useOnboardingContext must be used within PfOnboardingProvider'
    )
  })
})
