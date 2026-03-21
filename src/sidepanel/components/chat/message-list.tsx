import { useEffect, useRef } from 'react'
import type { Message } from '@/lib/types/conversation'
import { ScrollArea } from '@/sidepanel/components/ui/scroll-area'
import { MessageBubble } from './message-bubble'
import { Loader2, MessageSquare } from 'lucide-react'

interface MessageListProps {
  messages: Message[]
  isLoading: boolean
}

/** Scrollable list of chat messages with auto-scroll */
export function MessageList({ messages, isLoading }: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null)

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  // Empty state
  if (messages.length === 0 && !isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-muted-foreground gap-3">
        <MessageSquare className="h-10 w-10" />
        <p className="text-sm">Ask Gecko Agent anything</p>
      </div>
    )
  }

  return (
    <ScrollArea className="h-full">
      <div className="flex flex-col gap-3 p-4">
        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} />
        ))}

        {isLoading && (
          <div className="flex items-center gap-2 text-muted-foreground text-sm">
            <Loader2 className="h-4 w-4 animate-spin" />
            Gecko is thinking...
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </ScrollArea>
  )
}
