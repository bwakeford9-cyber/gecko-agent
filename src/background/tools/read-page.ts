import { MessageType } from '@/lib/types/messages'
import type { ToolResult } from '@/lib/types/tools'

/** Execute read_page: sends a message to the content script to extract page text */
export async function executeReadPage(toolCallId: string, tabId: number): Promise<ToolResult> {
  try {
    const response = await chrome.tabs.sendMessage(tabId, {
      type: MessageType.EXECUTE_TOOL,
      args: { tool: 'read_page' },
    })

    if (response?.success) {
      return {
        toolCallId,
        tool: 'read_page',
        success: true,
        result: response.result,
      }
    }

    return {
      toolCallId,
      tool: 'read_page',
      success: false,
      result: response?.result || 'Failed to read page content.',
    }
  } catch {
    return {
      toolCallId,
      tool: 'read_page',
      success: false,
      result: 'Could not read page. The content script may not be loaded on this page.',
    }
  }
}
