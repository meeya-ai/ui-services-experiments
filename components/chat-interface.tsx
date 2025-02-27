"use client"
import { useState, useEffect, useCallback } from "react"
import { useChat } from "@/components/chat-provider"
import { ChatMessages } from "@/components/chat-messages"
import { ChatStreamingView } from "@/components/chat-streaming-view"
import { ChatInput } from "@/components/chat-input"
import { Canvas } from "@/components/canvas"
import { ResizablePanel, ResizablePanelGroup, ResizableHandle } from "@/components/ui/resizable"
import { Button } from "@/components/ui/button"
import { RefreshCw } from "lucide-react"

export function ChatInterface() {
  const { messages, isStreaming, currentWidget, sendMessage, artifacts: providerArtifacts } = useChat()
  const [artifacts, setArtifacts] = useState<
    Array<{
      name: string
      content: string
      contentType: string
      phase: string
    }>
  >([])
  const [hasMessages, setHasMessages] = useState(false)
  const [showCanvas, setShowCanvas] = useState(false)

  // Update local state when chat provider's artifacts change
  useEffect(() => {
    console.log("[ChatInterface] Provider artifacts updated:", providerArtifacts)
    if (providerArtifacts && providerArtifacts.length > 0) {
      setArtifacts(providerArtifacts)
      setShowCanvas(true)
      console.log("[ChatInterface] Artifacts set from provider, showing canvas")
    }
  }, [providerArtifacts])

  useEffect(() => {
    setHasMessages(messages.length > 0)
    console.log("[ChatInterface] Messages updated, count:", messages.length)
  }, [messages])

  // Legacy handler for backward compatibility
  const handleArtifactDetected = useCallback((artifact: any) => {
    console.log("[ChatInterface] Legacy artifact detected:", artifact)
    const exists = artifacts.some((a) => a.name === artifact.name)

    if (!exists) {
      console.log("[ChatInterface] Adding new legacy artifact to state")
      setArtifacts((prev) => [...prev, artifact])

      if (!showCanvas) {
        console.log("[ChatInterface] Setting canvas visibility to true from legacy handler")
        setShowCanvas(true)
      }
    } else {
      console.log("[ChatInterface] Legacy artifact already exists, not adding")
    }
  }, [artifacts, showCanvas])

  const handleTryAnother = () => {
    window.location.reload()
  }

  return (
    <div className="flex h-screen relative bg-neutral-900 text-white overflow-hidden">
      <div className="flex-1 relative overflow-hidden">
        <ResizablePanelGroup direction="horizontal" className="h-full">
          {/* Chat content panel */}
          <ResizablePanel 
            defaultSize={showCanvas ? 60 : 100} 
            minSize={40}
          >
            <div className="flex flex-col h-screen overflow-hidden bg-black">
              {!hasMessages ? (
                <div className="h-full flex flex-col items-center">
                  <div className="w-full max-w-[80%] mx-auto mt-[22vh]">
                    <ChatInput onSubmit={sendMessage} isLoading={isStreaming} isPromptSubmitted={hasMessages} />
                  </div>
                </div>
              ) : (
                <>
                  {/* Scrollable message area */}
                  <div className="flex-1 overflow-y-auto px-8 pb-32">
                    <div className="pt-4 relative">
                      <ChatMessages messages={messages} onArtifactDetected={handleArtifactDetected} />
                      {isStreaming && currentWidget && (
                        <div className="mt-4">
                          <ChatStreamingView widget={currentWidget} />
                        </div>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          </ResizablePanel>

          {/* Artifact panel - only render when showCanvas is true */}
          {showCanvas && artifacts.length > 0 && (
            <>
              <ResizableHandle 
                withHandle 
                className="bg-white/20 after:bg-white/10" 
              />
              <ResizablePanel 
                defaultSize={40} 
                minSize={20} 
                maxSize={60}
                className="border-l border-white/10"
              >
                <div className="h-screen overflow-auto bg-neutral-900">
                  <Canvas artifacts={artifacts} />
                </div>
              </ResizablePanel>
            </>
          )}
        </ResizablePanelGroup>

        {/* Fixed position "Try Another" button */}
        {hasMessages && (
          <div className="fixed bottom-8 right-8 z-50">
            <Button
              onClick={handleTryAnother}
              className="bg-white text-black hover:bg-white/90"
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Try Another
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}