"use client"

import { useEffect } from "react"
import { ChatMessage } from "@/components/chat-message"
import type { Message } from "./chat-provider"
import { useAuth } from "@/contexts/AuthContext"

interface ChatMessagesProps {
    messages: Message[]
    onArtifactDetected?: (artifact: any) => void
}

export const ChatMessages = ({ messages, onArtifactDetected }: ChatMessagesProps) => {
    const { user } = useAuth()
    
    useEffect(() => {
        console.log("ChatMessages received messages:", messages)
    }, [messages])
    
    const safeMessages = Array.isArray(messages) ? messages : []
    const validMessages = safeMessages.filter((message) => message.content !== null && message.content !== undefined)
    
    useEffect(() => {
        if (!onArtifactDetected) return
        
        validMessages.forEach((message) => {
            if (message.type === "assistant" && message.content && message.content.phases) {
                message.content.phases.forEach((phase) => {
                    if (phase.fields && Array.isArray(phase.fields)) {
                        const artifactField = phase.fields.find(
                            (field) =>
                                field.name === "artifact_name" || (field.name === "update_phase" && field.value.includes("artifact")),
                        )
                        
                        if (artifactField) {
                            const contentField = phase.fields.find((field) => field.name === "content")
                            const contentTypeField = phase.fields.find((field) => field.name === "content_type")
                            
                            if (contentField) {
                                onArtifactDetected({
                                    name: artifactField.value,
                                    content: contentField.value,
                                    contentType: contentTypeField?.value || "text/plain",
                                    phase: phase.name,
                                })
                            }
                        }
                    }
                })
            }
        })
    }, [validMessages, onArtifactDetected])
    
    return (
        <div className="space-y-6 pt-4 overflow-y-auto max-h-screen">
            {validMessages.map((message, index) => (
                <ChatMessage
                    key={`${message.type}-${index}-${message.content?.requestId || message.requestId || index}`}
                    message={message}
                    user={user || { id: "guest", name: "Guest", email: "guest@example.com" }}
                />
            ))}
        </div>
    )
}