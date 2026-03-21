/** User settings stored in chrome.storage.sync */
export interface Settings {
  openrouterApiKey: string
  selectedModel: string
  mode: 'assistive' | 'automation'
}
