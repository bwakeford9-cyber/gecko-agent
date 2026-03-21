/** Available LLM models via OpenRouter */
export const DEFAULT_MODELS = [
  { id: 'anthropic/claude-3.5-sonnet', name: 'Claude 3.5 Sonnet' },
  { id: 'openai/gpt-4o', name: 'GPT-4o' },
  { id: 'google/gemini-2.0-flash-001', name: 'Gemini 2.0 Flash' },
  { id: 'meta-llama/llama-3.3-70b-instruct', name: 'Llama 3.3 70B' },
] as const

/** OpenRouter API endpoint */
export const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions'

/** Max messages kept in a conversation to limit token usage */
export const MAX_CONVERSATION_MESSAGES = 50

/** Default model when none is selected */
export const DEFAULT_MODEL_ID: string = DEFAULT_MODELS[0].id

/** Max activity log entries kept */
export const MAX_ACTIVITY_ENTRIES = 200

/** Storage keys */
export const STORAGE_KEYS = {
  SETTINGS: 'gecko_settings',
  CONVERSATIONS: 'gecko_conversations',
  ONBOARDING: 'gecko_onboarding_completed',
  PROMPTS: 'gecko_custom_prompts',
  ACTIVITY_LOG: 'gecko_activity_log',
} as const
