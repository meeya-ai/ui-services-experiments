import type { User } from "@/lib/auth"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"

interface ChatMessageProps {
  message: {
    prompt: string
    gameStyle: string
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

  return (
    <div className="flex space-x-4 px-4">
      <Avatar className="h-8 w-8">
        <AvatarFallback className="text-sm">{initials}</AvatarFallback>
      </Avatar>
      <div className="flex-1 space-y-1">
        <div className="inline-flex px-3 py-2 text-sm bg-white/5 rounded-md border border-white/10">
          <div className="space-y-1.5">
            <div className="text-neutral-400">
              <span className="text-neutral-200 font-medium">Prompt:</span> {message.prompt}
            </div>
            <div className="text-neutral-400">
              <span className="text-neutral-200 font-medium">Game Style:</span>{" "}
              {message.gameStyle
                .split("_")
                .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                .join(" ")}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

