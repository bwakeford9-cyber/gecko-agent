import { nanoid } from 'nanoid'
import type { Message, Conversation } from '@/lib/types/conversation'
import type { Settings } from '@/lib/types/settings'
import type { ToolCall } from '@/lib/types/tools'
import { callLLM } from '@/background/llm/openrouter-client'
import { TOOL_DEFINITIONS } from '@/background/tools/tool-registry'
import { SYSTEM_PROMPT } from '@/background/llm/prompts'
import { dispatchToolCall } from './tool-dispatcher'

/** Max iterations to prevent infinite loops */
const MAX_ITERATIONS = 5

/** Tell the content script to stop the scan animation */
async function stopScanOverlay(): Promise<void> {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
    if (tab?.id) {
      await chrome.tabs.sendMessage(tab.id, { type: 'SCAN_STOP' })
    }
  } catch {
    // Content script might not be loaded — ignore
  }
}

/** Result of the agent loop — all new messages produced */
export interface AgentLoopResult {
  newMessages: Message[]
  error?: string
}

/** Get the active tab ID */
async function getActiveTabId(): Promise<number | null> {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
  return tab?.id ?? null
}

/**
 * Run the agentic loop: send messages to LLM, execute tool calls, iterate.
 * Returns all new messages (assistant + tool results) produced during the loop.
 */
export async function runAgentLoop(
  conversation: Conversation,
  settings: Settings
): Promise<AgentLoopResult> {
  const newMessages: Message[] = []

  // Prepend system prompt if not already there
  const allMessages: Message[] = [...conversation.messages]
  if (allMessages.length === 0 || allMessages[0].role !== 'system') {
    allMessages.unshift({
      id: 'system',
      role: 'system',
      content: SYSTEM_PROMPT,
      timestamp: new Date().toISOString(),
    })
  }

  for (let iteration = 0; iteration < MAX_ITERATIONS; iteration++) {
    // Call the LLM with tools
    const result = await callLLM(
      allMessages,
      settings,
      TOOL_DEFINITIONS
    )

    // No tool calls — the LLM gave a final text response
    if (!result.toolCalls || result.toolCalls.length === 0) {
      await stopScanOverlay()
      const assistantMessage: Message = {
        id: nanoid(),
        role: 'assistant',
        content: result.content || '',
        timestamp: new Date().toISOString(),
      }
      newMessages.push(assistantMessage)
      allMessages.push(assistantMessage)
      return { newMessages }
    }

    // LLM wants to call tools — create assistant message with tool_calls
    const toolCalls: ToolCall[] = result.toolCalls.map((tc) => ({
      id: tc.id,
      tool: tc.function.name,
      args: JSON.parse(tc.function.arguments || '{}'),
      status: 'pending' as const,
    }))

    const assistantToolMessage: Message = {
      id: nanoid(),
      role: 'assistant',
      content: result.content || '',
      timestamp: new Date().toISOString(),
      toolCalls,
    }
    newMessages.push(assistantToolMessage)
    allMessages.push(assistantToolMessage)

    // Execute each tool call
    const tabId = await getActiveTabId()
    if (tabId === null) {
      // No active tab — return error tool results
      for (const tc of result.toolCalls) {
        const toolResultMsg: Message = {
          id: nanoid(),
          role: 'tool',
          content: 'No active tab available to execute this tool.',
          timestamp: new Date().toISOString(),
          toolCallId: tc.id,
        }
        newMessages.push(toolResultMsg)
        allMessages.push(toolResultMsg)
      }
      continue
    }

    for (const tc of result.toolCalls) {
      // Update status to running
      const matchingCall = toolCalls.find((c) => c.id === tc.id)
      if (matchingCall) matchingCall.status = 'running'

      const toolResult = await dispatchToolCall(tc, tabId)

      // Update status
      if (matchingCall) {
        matchingCall.status = toolResult.success ? 'success' : 'error'
        matchingCall.result = toolResult.result
        matchingCall.completedAt = new Date().toISOString()
      }

      // Add tool result message for the LLM
      const toolResultMsg: Message = {
        id: nanoid(),
        role: 'tool',
        content: toolResult.result,
        timestamp: new Date().toISOString(),
        toolCallId: tc.id,
      }
      newMessages.push(toolResultMsg)
      allMessages.push(toolResultMsg)
    }

    // Loop continues — LLM will see the tool results and respond
  }

  // Hit max iterations
  await stopScanOverlay()
  const fallbackMessage: Message = {
    id: nanoid(),
    role: 'assistant',
    content: 'I reached the maximum number of tool iterations. Here is what I found so far based on the tools I used.',
    timestamp: new Date().toISOString(),
  }
  newMessages.push(fallbackMessage)
  return { newMessages }
}
