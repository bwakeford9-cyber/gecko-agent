import type { OpenAIToolCall, ToolResult } from '@/lib/types/tools'
import { executeTool } from '@/background/tools/tool-registry'

/** Dispatch a tool call to the appropriate handler */
export async function dispatchToolCall(
  toolCall: OpenAIToolCall,
  tabId: number
): Promise<ToolResult> {
  const toolName = toolCall.function.name
  let args: Record<string, unknown> = {}

  try {
    args = JSON.parse(toolCall.function.arguments || '{}')
  } catch {
    return {
      toolCallId: toolCall.id,
      tool: toolName,
      success: false,
      result: 'Invalid tool arguments (malformed JSON).',
    }
  }

  return executeTool(toolCall.id, toolName, args, tabId)
}
