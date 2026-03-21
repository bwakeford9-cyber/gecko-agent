import { useState, useEffect } from 'react'
import { useSettingsStore } from '@/stores/settings-store'
import { usePromptsStore } from '@/stores/prompts-store'
import { ApiKeyInput } from '@/sidepanel/components/settings/api-key-input'
import { ModelSelector } from '@/sidepanel/components/settings/model-selector'
import { PromptManager } from '@/sidepanel/components/settings/prompt-manager'
import { Button } from '@/sidepanel/components/ui/button'
import { toast } from 'sonner'

/** Settings view: API key config + model selection + prompt manager */
export function SettingsView() {
  const { settings, loadSettings, updateSettings } = useSettingsStore()
  const loadPrompts = usePromptsStore((s) => s.loadPrompts)
  const [apiKey, setApiKey] = useState('')
  const [model, setModel] = useState('')

  useEffect(() => {
    loadSettings()
    loadPrompts()
  }, [loadSettings, loadPrompts])

  // Sync local form state when settings load
  useEffect(() => {
    if (settings) {
      setApiKey(settings.openrouterApiKey)
      setModel(settings.selectedModel)
    }
  }, [settings])

  const handleSave = async () => {
    await updateSettings({ openrouterApiKey: apiKey, selectedModel: model })
    toast.success('Settings saved')
  }

  return (
    <div className="flex flex-col gap-6 p-4 overflow-y-auto h-full">
      <h2 className="text-lg font-semibold">Settings</h2>
      <ApiKeyInput value={apiKey} onChange={setApiKey} />
      <ModelSelector value={model} onChange={setModel} apiKey={apiKey} />
      <Button onClick={handleSave} className="w-full">
        Save
      </Button>

      <div className="border-t border-border pt-4">
        <PromptManager />
      </div>
    </div>
  )
}
