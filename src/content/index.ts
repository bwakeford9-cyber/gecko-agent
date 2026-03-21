import { handleContentMessage } from './message-bridge'

console.log('[Gecko Agent] Content script loaded')

chrome.runtime.onMessage.addListener(handleContentMessage)
