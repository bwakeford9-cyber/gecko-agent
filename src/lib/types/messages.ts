/** Chrome message passing types between sidepanel ↔ service worker */

export enum MessageType {
  SEND_MESSAGE = 'SEND_MESSAGE',
  LLM_RESPONSE = 'LLM_RESPONSE',
  LLM_ERROR = 'LLM_ERROR',
  UPDATE_SETTINGS = 'UPDATE_SETTINGS',
  TOOL_CALL_START = 'TOOL_CALL_START',
  TOOL_CALL_END = 'TOOL_CALL_END',
  EXECUTE_TOOL = 'EXECUTE_TOOL',
  TOOL_RESULT = 'TOOL_RESULT',
}

export interface SendMessagePayload {
  conversationId: string
  content: string
}

export interface LLMResponsePayload {
  conversationId: string
  message: {
    id: string
    role: 'assistant'
    content: string
    timestamp: string
    toolCalls?: import('./tools').ToolCall[]
  }
}

export interface LLMErrorPayload {
  conversationId: string
  error: string
}

export interface UpdateSettingsPayload {
  openrouterApiKey?: string
  selectedModel?: string
  mode?: 'assistive' | 'automation'
}

export type ChromeMessage =
  | { type: MessageType.SEND_MESSAGE; payload: SendMessagePayload }
  | { type: MessageType.LLM_RESPONSE; payload: LLMResponsePayload }
  | { type: MessageType.LLM_ERROR; payload: LLMErrorPayload }
  | { type: MessageType.UPDATE_SETTINGS; payload: UpdateSettingsPayload }
