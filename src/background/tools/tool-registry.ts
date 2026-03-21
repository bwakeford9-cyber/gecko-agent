import type { OpenAITool, ToolResult } from '@/lib/types/tools'
import { executeReadPage } from './read-page'

/** Tool handler signature */
type ToolHandler = (toolCallId: string, args: Record<string, unknown>, tabId: number) => Promise<ToolResult>

/** Registry mapping tool names to their handlers */
const toolHandlers: Record<string, ToolHandler> = {
  read_page: (toolCallId, _args, tabId) => executeReadPage(toolCallId, tabId),
}

/** Execute a tool by name */
export async function executeTool(
  toolCallId: string,
  toolName: string,
  args: Record<string, unknown>,
  tabId: number
): Promise<ToolResult> {
  const handler = toolHandlers[toolName]
  if (!handler) {
    return {
      toolCallId,
      tool: toolName,
      success: false,
      result: `Unknown tool: ${toolName}`,
    }
  }
  return handler(toolCallId, args, tabId)
}

/** OpenAI-compatible tool definitions sent to the LLM */
export const TOOL_DEFINITIONS: OpenAITool[] = [
  {
    type: 'function',
    function: {
      name: 'read_page',
      description: 'Read the text content of the currently active browser tab. Returns the page title, URL, and visible text content. Use this to understand what the user is looking at.',
      parameters: {
        type: 'object',
        properties: {},
        required: [],
      },
    },
  },
]
