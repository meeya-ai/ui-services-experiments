"use client"
import { useEffect, useState } from "react"
import type { WidgetContent } from "./chat-provider"
import { ChatWidget } from "./chat-widget"

interface ChatStreamingViewProps {
    widget: WidgetContent | null
}

export function ChatStreamingView({ widget }: ChatStreamingViewProps) {
    const [expandedPhases, setExpandedPhases] = useState<Set<number>>(new Set())

    // Debug logging
    console.log("Rendering streaming view with widget:", widget)

    useEffect(() => {
        if (!widget || !widget.phases) return

        // Find the index of the phase that's in progress
        const inProgressIndex = widget.phases.findIndex((phase) => phase.status === "in_progress")

        if (inProgressIndex !== -1) {
            setExpandedPhases(new Set([inProgressIndex]))
        } else if (widget.phases.length > 0) {
            // If no in-progress phase, expand the last phase
            setExpandedPhases(new Set([widget.phases.length - 1]))
        }
    }, [widget])

    // If no widget or empty phases, show a loading state
    if (!widget) {
        return (
            <div className="space-y-6 pt-4 px-4">
                <div className="flex items-start space-x-4">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-neutral-900 border border-white/20 flex items-center justify-center text-base">
                        🤖
                    </div>
                    <div className="flex-1 min-w-0">
                        <div className="text-sm text-white font-medium mb-1">Meeya</div>
                        <div className="text-neutral-400 text-sm">
                            <div className="animate-pulse">Thinking...</div>
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="space-y-6 pt-4">
            <ChatWidget
                title={widget.title || "Response"}
                phases={widget.phases || []}
                isLatest={true}
                explicitlyOpened={true}
            />
        </div>
    )
}

