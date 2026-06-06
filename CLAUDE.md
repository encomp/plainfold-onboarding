# @plainfold/onboarding

Onboarding wizard provider for Plainfold apps. Renders a step-based wizard overlay using plain HTML styled with `--pf-*` CSS variables. Persists completion state via `@plainfold/store`.

## Architecture

Position in dependency graph: **application layer**. Depends on `@plainfold/store` for persistence. Does NOT depend on `@plainfold/ui` -- uses plain HTML with CSS custom properties.

Persistence: Uses `Settings.get/set/remove` from `@plainfold/store` with key `pf:onboarding:completed`.

## Public API

### PfOnboardingProvider
Context provider that manages onboarding state (current step, completion). Must be nested inside `PfStoreReady`.

```tsx
<PfOnboardingProvider totalSteps={3}>
  <PfOnboardingWizard steps={steps} onComplete={handleComplete} />
  <App />
</PfOnboardingProvider>
```

### PfOnboardingWizard
Step-based wizard UI rendered as a fixed overlay. Accepts an array of steps with `title` and `content` (ReactNode). Shows progress dots, Back/Next navigation, and "Get Started" on the last step. Returns null when onboarding is completed.

```tsx
const steps = [
  { title: 'Welcome', content: <p>Welcome!</p> },
  { title: 'Setup', content: <SettingsForm /> },
  { title: 'Done', content: <p>All set!</p> },
]
<PfOnboardingWizard steps={steps} onComplete={() => navigate('/')} />
```

### useOnboarding()
Hook returning the onboarding context: `{ isCompleted, currentStep, totalSteps, goNext, goBack, goToStep, complete, reset }`.

## Key Decisions

- **No @plainfold/ui dependency** -- plain HTML + `--pf-*` CSS variables for styling
- **Provider returns null until store read completes** -- prevents flash of wizard
- **Store key:** `pf:onboarding:completed` (boolean)
- **React >= 19 only**

## Development

```bash
npm install
npm test           # Vitest (fake-indexeddb for IndexedDB in jsdom)
npm run build      # ESM + CJS via Vite library mode
npm run lint       # ESLint
npm run typecheck  # TypeScript
```

## Testing

Uses fake-indexeddb to provide IndexedDB in jsdom. Mock `@plainfold/store` with an in-memory Map in tests.

## CI/CD

PR: lint -> typecheck -> test -> build. Publishing via Changesets.
