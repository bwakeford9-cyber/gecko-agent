import type { Settings } from '@/lib/types/settings'
import { partialSettingsSchema } from '@/lib/validations/settings-schema'
import { STORAGE_KEYS, DEFAULT_MODEL_ID } from '@/lib/constants'

const DEFAULT_SETTINGS: Settings = {
  openrouterApiKey: '',
  selectedModel: DEFAULT_MODEL_ID,
  mode: 'assistive',
}

/** Retrieve settings from chrome.storage.sync */
export async function getSettings(): Promise<Settings> {
  const result = await chrome.storage.sync.get(STORAGE_KEYS.SETTINGS)
  const stored = result[STORAGE_KEYS.SETTINGS]
  if (!stored) return DEFAULT_SETTINGS
  return { ...DEFAULT_SETTINGS, ...stored }
}

/** Save partial settings update to chrome.storage.sync */
export async function saveSettings(partial: Partial<Settings>): Promise<void> {
  const validated = partialSettingsSchema.parse(partial)
  const current = await getSettings()
  const updated = { ...current, ...validated }
  await chrome.storage.sync.set({ [STORAGE_KEYS.SETTINGS]: updated })
}

/** Check if the user has configured an API key */
export async function hasApiKey(): Promise<boolean> {
  const settings = await getSettings()
  return settings.openrouterApiKey.length > 0
}
