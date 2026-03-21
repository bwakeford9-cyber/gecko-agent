import { create } from 'zustand'
import { nanoid } from 'nanoid'
import type { Conversation, Message } from '@/lib/types/conversation'
import { MessageType } from '@/lib/types/messages'
import { STORAGE_KEYS } from '@/lib/constants'

interface ChatState {
  conversations: Conversation[]
  activeConversationId: string | null
  isLoading: boolean
  error: string | null

  /** Load conversations from chrome.storage.local */
  loadConversations: () => Promise<void>

  /** Send a user message and get LLM response via background worker */
  sendMessage: (content: string) => Promise<void>

  /** Create a new empty conversation, returns its ID */
  createConversation: () => string

  /** Switch active conversation */
  setActiveConversation: (id: string) => void

  /** Reset: start a fresh conversation */
  resetConversation: () => void

  /** Delete a conversation */
  deleteConversation: (id: string) => void

  /** Clear error state */
  clearError: () => void
}

export const useChatStore = create<ChatState>((set, get) => ({
  conversations: [],
  activeConversationId: null,
  isLoading: false,
  error: null,

  loadConversations: async () => {
    const result = await chrome.storage.local.get(STORAGE_KEYS.CONVERSATIONS)
    const stored = result[STORAGE_KEYS.CONVERSATIONS]
    const conversations: Conversation[] = Array.isArray(stored) ? stored : []
    const activeId = conversations.length > 0 ? conversations[conversations.length - 1].id : null
    set({ conversations, activeConversationId: activeId })
  },

  sendMessage: async (content: string) => {
    const state = get()
    let conversationId = state.activeConversationId

    // Auto-create a conversation if none active
    if (!conversationId) {
      conversationId = get().createConversation()
    }

    // Optimistically add the user message to state
    const userMessage: Message = {
      id: nanoid(),
      role: 'user',
      content,
      timestamp: new Date().toISOString(),
    }

    set((s) => ({
      isLoading: true,
      error: null,
      conversations: s.conversations.map((c) =>
        c.id === conversationId
          ? { ...c, messages: [...c.messages, userMessage], updatedAt: new Date().toISOString() }
          : c
      ),
    }))

    // Send to background worker
    try {
      const response = await chrome.runtime.sendMessage({
        type: MessageType.SEND_MESSAGE,
        payload: { conversationId, content },
      })

      if (response?.type === MessageType.LLM_ERROR) {
        set({ isLoading: false, error: response.payload.error })
        return
      }

      if (response?.type === MessageType.LLM_RESPONSE) {
        // Agent loop returns all new messages (tool calls + tool results + assistant)
        const newMessages = (response.payload.messages as Message[]) ?? []
        set((s) => ({
          isLoading: false,
          conversations: s.conversations.map((c) =>
            c.id === conversationId
              ? { ...c, messages: [...c.messages, ...newMessages], updatedAt: new Date().toISOString() }
              : c
          ),
        }))
      }
    } catch {
      set({ isLoading: false, error: 'Failed to communicate with background worker.' })
    }
  },

  createConversation: () => {
    const id = nanoid()
    const newConversation: Conversation = {
      id,
      title: 'New Chat',
      messages: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    set((s) => ({
      conversations: [...s.conversations, newConversation],
      activeConversationId: id,
    }))
    return id
  },

  setActiveConversation: (id: string) => {
    set({ activeConversationId: id, error: null })
  },

  resetConversation: () => {
    const id = nanoid()
    const fresh: Conversation = {
      id,
      title: 'New Chat',
      messages: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    set((s) => ({
      conversations: [...s.conversations, fresh],
      activeConversationId: id,
      error: null,
    }))
  },

  deleteConversation: (id: string) => {
    set((s) => {
      const filtered = s.conversations.filter((c) => c.id !== id)
      const newActiveId = s.activeConversationId === id
        ? (filtered.length > 0 ? filtered[filtered.length - 1].id : null)
        : s.activeConversationId
      return { conversations: filtered, activeConversationId: newActiveId }
    })
    // Also delete from storage
    chrome.storage.local.get(STORAGE_KEYS.CONVERSATIONS).then((result) => {
      const stored = result[STORAGE_KEYS.CONVERSATIONS]
      if (Array.isArray(stored)) {
        const filtered = stored.filter((c: Conversation) => c.id !== id)
        chrome.storage.local.set({ [STORAGE_KEYS.CONVERSATIONS]: filtered })
      }
    })
  },

  clearError: () => set({ error: null }),
}))
