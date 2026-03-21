import { useState } from 'react'
import { ExternalLink } from 'lucide-react'
import logoUrl from '/icons/logo-original.png'
import { useUIStore } from '@/stores/ui-store'
import { useSettingsStore } from '@/stores/settings-store'
import { ApiKeyInput } from '@/sidepanel/components/settings/api-key-input'
import { ModelSelector } from '@/sidepanel/components/settings/model-selector'
import { Button } from '@/sidepanel/components/ui/button'
import { DEFAULT_MODEL_ID } from '@/lib/constants'

/** First-launch onboarding: API key + model selection */
export function OnboardingView() {
  const [apiKey, setApiKey] = useState('')
  const [model, setModel] = useState(DEFAULT_MODEL_ID)
  const completeOnboarding = useUIStore((s) => s.completeOnboarding)
  const updateSettings = useSettingsStore((s) => s.updateSettings)

  const handleGetStarted = async () => {
    await updateSettings({ openrouterApiKey: apiKey, selectedModel: model })
    await completeOnboarding()
  }

  return (
    <div className="flex flex-col items-center justify-center h-screen px-6 gap-6">
      {/* Logo + Title */}
      <div className="flex flex-col items-center gap-2">
        <img src={logoUrl} alt="Gecko Agent" className="h-12 w-12" />
        <h1 className="text-xl font-bold">Welcome to Gecko Agent</h1>
        <p className="text-sm text-muted-foreground text-center">
          Your AI-powered browser assistant
        </p>
      </div>

      {/* Config form */}
      <div className="w-full space-y-4">
        <ApiKeyInput value={apiKey} onChange={setApiKey} />
        <ModelSelector value={model} onChange={setModel} apiKey={apiKey} />
      </div>

      {/* External link */}
      <a
        href="https://openrouter.ai/keys"
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
      >
        Get your API key at openrouter.ai
        <ExternalLink className="h-3 w-3" />
      </a>

      {/* CTA */}
      <Button
        onClick={handleGetStarted}
        disabled={!apiKey.trim()}
        className="w-full"
        size="lg"
      >
        Get Started
      </Button>
    </div>
  )
}
