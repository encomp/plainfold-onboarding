import type { ReactNode } from 'react'
import { useOnboardingContext } from './onboarding-context'

interface PfOnboardingStep {
  title: string
  content: ReactNode
}

interface PfOnboardingWizardProps {
  steps: PfOnboardingStep[]
  onComplete?: () => void
  'data-testid'?: string
}

export function PfOnboardingWizard({ steps, onComplete, 'data-testid': testId }: PfOnboardingWizardProps) {
  const { currentStep, totalSteps, goNext, goBack, complete, isCompleted } = useOnboardingContext()

  if (isCompleted) return null

  const step = steps[currentStep]
  if (!step) return null

  const isFirst = currentStep === 0
  const isLast = currentStep === totalSteps - 1

  const handleNext = async () => {
    if (isLast) {
      await complete()
      onComplete?.()
    } else {
      goNext()
    }
  }

  const progressDots = Array.from({ length: totalSteps }, (_, i) => i)

  const overlayStyle: React.CSSProperties = {
    position: 'fixed',
    inset: 0,
    background: 'var(--pf-bg-overlay)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  }

  const cardStyle: React.CSSProperties = {
    position: 'relative',
    zIndex: 1001,
    background: 'var(--pf-bg-surface)',
    border: '1px solid var(--pf-border)',
    borderRadius: 'var(--pf-radius-lg)',
    padding: '32px',
    maxWidth: '560px',
    width: '100%',
    maxHeight: '90vh',
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
  }

  const btnPrimary: React.CSSProperties = {
    background: 'var(--pf-accent)',
    color: 'var(--pf-bg-base)',
    border: '1px solid transparent',
    fontFamily: 'var(--pf-font-ui)',
    fontSize: '14px',
    fontWeight: 500,
    padding: '10px 20px',
    borderRadius: 'var(--pf-radius-md)',
    cursor: 'pointer',
  }

  const btnGhost: React.CSSProperties = {
    background: 'transparent',
    color: 'var(--pf-text-secondary)',
    border: '1px solid transparent',
    fontFamily: 'var(--pf-font-ui)',
    fontSize: '14px',
    padding: '10px 20px',
    borderRadius: 'var(--pf-radius-md)',
    cursor: 'pointer',
  }

  return (
    <div data-testid={testId} style={overlayStyle}>
      <div style={cardStyle}>
        {/* Progress dots */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '8px' }}>
          {progressDots.map(i => (
            <div
              key={i}
              data-testid={`wizard-dot-${i}`}
              style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                background: i === currentStep ? 'var(--pf-accent)' : i < currentStep ? 'var(--pf-accent-muted)' : 'var(--pf-bg-surface-alt)',
                transition: 'background 0.2s',
              }}
            />
          ))}
        </div>

        {/* Step title */}
        <h2 style={{ fontFamily: 'var(--pf-font-ui)', fontSize: '20px', fontWeight: 600, color: 'var(--pf-text-primary)', margin: 0, textAlign: 'center' }}>
          {step.title}
        </h2>

        {/* Step content */}
        <div>{step.content}</div>

        {/* Navigation */}
        <div style={{ display: 'flex', justifyContent: isFirst ? 'flex-end' : 'space-between', gap: '8px' }}>
          {!isFirst && (
            <button onClick={goBack} style={btnGhost} data-testid="wizard-back">
              Back
            </button>
          )}
          <button onClick={handleNext} style={btnPrimary} data-testid="wizard-next">
            {isLast ? 'Get Started' : 'Next'}
          </button>
        </div>
      </div>
    </div>
  )
}
