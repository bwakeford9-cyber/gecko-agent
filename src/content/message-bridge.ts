import { MessageType } from '@/lib/types/messages'
import { readPageText, readPageMeta } from './dom-reader'
import { showScanOverlay, removeScanOverlay } from './scan-overlay'

const SCAN_STOP = 'SCAN_STOP'

/** Handle incoming messages from the service worker */
export function handleContentMessage(
  message: { type: string; args?: Record<string, unknown> },
  _sender: chrome.runtime.MessageSender,
  sendResponse: (response: unknown) => void
): boolean {
  // Stop scan animation
  if (message.type === SCAN_STOP) {
    removeScanOverlay()
    sendResponse({ ok: true })
    return true
  }

  if (message.type !== MessageType.EXECUTE_TOOL) return false

  const toolName = message.args?.tool as string | undefined

  switch (toolName) {
    case 'read_page': {
      showScanOverlay()
      const meta = readPageMeta()
      const text = readPageText()
      const result = `**Page:** ${meta.title}\n**URL:** ${meta.url}\n${meta.description ? `**Description:** ${meta.description}\n` : ''}\n---\n\n${text}`
      sendResponse({ success: true, result })
      return true
    }

    default:
      sendResponse({ success: false, result: `Unknown tool: ${toolName}` })
      return true
  }
}
