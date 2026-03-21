import type { Message } from '@/lib/types/conversation'
import type { Settings } from '@/lib/types/settings'
import type { OpenAITool, OpenAIToolCall } from '@/lib/types/tools'
import { OPENROUTER_API_URL } from '@/lib/constants'
import { formatMessagesForApi } from './message-formatter'

/** Response from the LLM — either text content or tool calls */
export interface LLMCallResult {
  content: string | null
  toolCalls: OpenAIToolCall[]
}

/** Send messages to LLM via OpenRouter, with optional tool definitions */
export async function callLLM(
  messages: Message[],
  settings: Settings,
  tools?: OpenAITool[]
): Promise<LLMCallResult> {
  let response: Response

  const body: Record<string, unknown> = {
    model: settings.selectedModel,
    messages: formatMessagesForApi(messages),
  }

  // Only include tools if provided and non-empty
  if (tools && tools.length > 0) {
    body.tools = tools
  }

  try {
    response = await fetch(OPENROUTER_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${settings.openrouterApiKey}`,
        'HTTP-Referer': 'chrome-extension://gecko-agent',
        'X-Title': 'Gecko Agent',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    })
  } catch {
    throw new Error('Network error. Check your connection.')
  }

  if (!response.ok) {
    let errorDetail = ''
    try {
      const errorData = await response.json()
      errorDetail = errorData?.error?.message || JSON.stringify(errorData)
    } catch {
      errorDetail = await response.text().catch(() => '')
    }

    if (response.status === 401) {
      throw new Error('Invalid API key. Check your OpenRouter key in Settings.')
    }
    if (response.status === 429) {
      throw new Error('Rate limit reached. Please wait a moment.')
    }
    if (response.status >= 500) {
      throw new Error('OpenRouter server error. Try again later.')
    }
    throw new Error(`OpenRouter error (${response.status}): ${errorDetail}`)
  }

  const data = await response.json()
  const choice = data?.choices?.[0]?.message

  if (!choice) {
    throw new Error('Unexpected response format from OpenRouter.')
  }

  return {
    content: choice.content ?? null,
    toolCalls: choice.tool_calls ?? [],
  }
}
