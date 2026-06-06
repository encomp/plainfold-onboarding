import { render, screen, act, waitFor } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { PfOnboardingProvider } from './PfOnboardingProvider'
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

function TestConsumer() {
  const { isCompleted, currentStep, totalSteps } = useOnboarding()
  return (
    <div>
      <span data-testid="completed">{String(isCompleted)}</span>
      <span data-testid="step">{currentStep}</span>
      <span data-testid="total">{totalSteps}</span>
    </div>
  )
}

function CompleteButton() {
  const { complete } = useOnboarding()
  return <button onClick={() => complete()}>Complete</button>
}

function ResetButton() {
  const { reset } = useOnboarding()
  return <button onClick={() => reset()}>Reset</button>
}

describe('PfOnboardingProvider', () => {
  beforeEach(() => {
    mockStore.clear()
  })

  it('renders children after loading', async () => {
    render(
      <PfOnboardingProvider totalSteps={3}>
        <div data-testid="child">Hello</div>
      </PfOnboardingProvider>
    )

    await waitFor(() => {
      expect(screen.getByTestId('child')).toBeInTheDocument()
    })
    expect(screen.getByTestId('child')).toHaveTextContent('Hello')
  })

  it('reads completion state from store', async () => {
    mockStore.set('pf:onboarding:completed', true)

    render(
      <PfOnboardingProvider totalSteps={3}>
        <TestConsumer />
      </PfOnboardingProvider>
    )

    await waitFor(() => {
      expect(screen.getByTestId('completed')).toHaveTextContent('true')
    })
  })

  it('defaults to not completed when store has no value', async () => {
    render(
      <PfOnboardingProvider totalSteps={3}>
        <TestConsumer />
      </PfOnboardingProvider>
    )

    await waitFor(() => {
      expect(screen.getByTestId('completed')).toHaveTextContent('false')
    })
  })

  it('complete() persists to store', async () => {
    render(
      <PfOnboardingProvider totalSteps={3}>
        <TestConsumer />
        <CompleteButton />
      </PfOnboardingProvider>
    )

    await waitFor(() => {
      expect(screen.getByTestId('completed')).toHaveTextContent('false')
    })

    await act(async () => {
      screen.getByText('Complete').click()
    })

    expect(screen.getByTestId('completed')).toHaveTextContent('true')
    expect(mockStore.get('pf:onboarding:completed')).toBe(true)
  })

  it('reset() clears state and returns to step 0', async () => {
    mockStore.set('pf:onboarding:completed', true)

    render(
      <PfOnboardingProvider totalSteps={3}>
        <TestConsumer />
        <ResetButton />
      </PfOnboardingProvider>
    )

    await waitFor(() => {
      expect(screen.getByTestId('completed')).toHaveTextContent('true')
    })

    await act(async () => {
      screen.getByText('Reset').click()
    })

    expect(screen.getByTestId('completed')).toHaveTextContent('false')
    expect(screen.getByTestId('step')).toHaveTextContent('0')
    expect(mockStore.has('pf:onboarding:completed')).toBe(false)
  })

  it('provides totalSteps from props', async () => {
    render(
      <PfOnboardingProvider totalSteps={5}>
        <TestConsumer />
      </PfOnboardingProvider>
    )

    await waitFor(() => {
      expect(screen.getByTestId('total')).toHaveTextContent('5')
    })
  })
})
