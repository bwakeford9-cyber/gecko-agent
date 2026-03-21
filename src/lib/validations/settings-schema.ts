import { z } from 'zod/v4'

/** Zod schema for validating user settings */
export const settingsSchema = z.object({
  openrouterApiKey: z.string().min(1, 'API key is required'),
  selectedModel: z.string().min(1, 'Model selection is required'),
  mode: z.enum(['assistive', 'automation']),
})

/** Schema for partial settings updates */
export const partialSettingsSchema = settingsSchema.partial()

export type ValidatedSettings = z.infer<typeof settingsSchema>
