/** User settings stored in chrome.storage.sync */
export interface Settings {
  openrouterApiKey: string
  selectedModel: string
  mode: 'assistive' | 'automation'
}

/** A saved prompt callable via /command in the chat */
export interface CustomPrompt {
  id: string
  /** Slash command name (without the /) */
  command: string
  /** Short label shown in the UI */
  label: string
  /** The full prompt content sent to the LLM */
  content: string
}
