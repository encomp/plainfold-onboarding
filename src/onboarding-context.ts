import { createContext, useContext } from 'react'

export interface OnboardingContextValue {
  isCompleted: boolean
  currentStep: number
  totalSteps: number
  goNext: () => void
  goBack: () => void
  goToStep: (step: number) => void
  complete: () => Promise<void>
  reset: () => Promise<void>
}

export const OnboardingContext = createContext<OnboardingContextValue | null>(null)

export function useOnboardingContext() {
  const ctx = useContext(OnboardingContext)
  if (!ctx) throw new Error('useOnboardingContext must be used within PfOnboardingProvider')
  return ctx
}
