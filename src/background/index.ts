import { handleMessage } from './message-handler'

// Listen for messages from sidepanel / content scripts
chrome.runtime.onMessage.addListener(handleMessage)

// Open side panel when the extension icon is clicked
chrome.action.onClicked.addListener((tab) => {
  if (tab.id) {
    chrome.sidePanel.open({ tabId: tab.id })
  }
})

console.log('[Gecko Agent] Service worker started')
