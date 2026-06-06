import { useState, useEffect, useCallback, type ReactNode } from 'react'
import { Settings } from '@plainfold/store'
import { OnboardingContext } from './onboarding-context'

const STORE_KEY = 'pf:onboarding:completed'

interface PfOnboardingProviderProps {
  totalSteps: number
  children: ReactNode
}

export function PfOnboardingProvider({ totalSteps, children }: PfOnboardingProviderProps) {
  const [isCompleted, setIsCompleted] = useState<boolean | null>(null)
  const [currentStep, setCurrentStep] = useState(0)

  useEffect(() => {
    Settings.get<boolean>(STORE_KEY).then(val => {
      setIsCompleted(val ?? false)
    })
  }, [])

  const goNext = useCallback(() => {
    setCurrentStep(s => Math.min(s + 1, totalSteps - 1))
  }, [totalSteps])

  const goBack = useCallback(() => {
    setCurrentStep(s => Math.max(s - 1, 0))
  }, [])

  const goToStep = useCallback((step: number) => {
    setCurrentStep(Math.max(0, Math.min(step, totalSteps - 1)))
  }, [totalSteps])

  const complete = useCallback(async () => {
    await Settings.set(STORE_KEY, true)
    setIsCompleted(true)
  }, [])

  const reset = useCallback(async () => {
    await Settings.remove(STORE_KEY)
    setIsCompleted(false)
    setCurrentStep(0)
  }, [])

  if (isCompleted === null) return null

  return (
    <OnboardingContext.Provider value={{ isCompleted, currentStep, totalSteps, goNext, goBack, goToStep, complete, reset }}>
      {children}
    </OnboardingContext.Provider>
  )
}
