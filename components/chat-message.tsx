import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { ChatWidget } from "@/components/chat-widget"

export interface User {
  id: string
  name: string
  email: string
}

interface ChatMessageProps {
  message: {
    type: "user" | "assistant"
    content: any
    requestId?: string
  }
  user: User
}

export function ChatMessage({ message, user }: ChatMessageProps) {
  const initials = user.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
    : "U"

  if (message.type === "user") {
    return (
      <div className="flex space-x-4">
        <Avatar className="h-10 w-10">
          <AvatarFallback className="text-lg">🗣️</AvatarFallback>
        </Avatar>
        <div className="flex-1 space-y-2">
          <div className="text-sm font-medium text-white">You</div>
          <div className="inline-flex px-4 py-3 text-sm bg-white/5 rounded-md border border-white/10">
            <div className="space-y-2 w-full">
              <div className="text-neutral-200">
                <span className="font-medium">Prompt</span> {message.content.prompt}
              </div>
              <div className="text-neutral-200">
                <span className="font-medium">Game Style</span>{" "}
                {message.content.gameStyle
                  .split("_")
                  .map((word: string) => word.charAt(0).toUpperCase() + word.slice(1))
                  .join(" ")}
              </div>
              {(message.requestId || message.content.requestId) && (
                <div className="text-neutral-200">
                  <span className="font-medium">Request ID</span>{" "}
                  <code className="text-xs bg-black/30 p-1 rounded">
                    {message.requestId || message.content.requestId}
                  </code>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    )
  } else if (message.type === "assistant") {
    return (
      <div className="flex-1">
        <ChatWidget 
          title={message.content.title || "Response"} 
          phases={message.content.phases || []} 
        />
      </div>
    )
  }

  return null
}