"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Settings2 } from "lucide-react"
import { AdvancedSettings } from "@/components/advanced-settings"
import { ChatWidget } from "@/components/chat-widget"
import { ChatMessage } from "@/components/chat-message"

const gameStyles = [
  { value: "hidden_objects", label: "Hidden Objects" },
  { value: "narrative_choices", label: "Narrative Choices" },
  { value: "dress_up_select", label: "Dress Up Select" },
]

// Mock user for development
const mockUser = {
  id: "1",
  name: "Amrit Pandey",
  email: "amrit@meeya.ai",
}

export function ChatInterface() {
  const [prompt, setPrompt] = useState("")
  const [gameStyle, setGameStyle] = useState("")
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const [messages, setMessages] = useState<any[]>([])
  const [expandedWidgets, setExpandedWidgets] = useState<Set<number>>(new Set())
  const [isInputFixed, setIsInputFixed] = useState(false)

  useEffect(() => {
    setIsInputFixed(messages.length > 0)
  }, [messages])

  const handleWidgetExpand = (index: number, isExpanded: boolean) => {
    setExpandedWidgets((prev) => {
      const next = new Set(prev)
      if (isExpanded) {
        next.add(index)
      } else {
        next.delete(index)
      }
      return next
    })
  }

  const handleSubmit = async () => {
    if (!prompt || !gameStyle) return

    // Add user message
    const userMessage = {
      type: "user",
      content: {
        prompt,
        gameStyle,
      },
    }

    // Add AI response
    const aiMessage = {
      type: "assistant",
      content: {
        title: "Building Storyboard...",
        phases: [
          {
            name: "Understanding Request",
            status: "in_progress",
            fields: [],
            timestamp: "0.5s",
            reasoning: "Analyzing prompt complexity and game style requirements...",
          },
          {
            name: "Planning Structure",
            status: "pending",
            fields: [],
            timestamp: "...",
          },
          {
            name: "Generating Content",
            status: "pending",
            fields: [],
            timestamp: "...",
          },
          {
            name: "Final Review",
            status: "pending",
            fields: [],
            timestamp: "...",
          },
        ],
      },
    }

    setMessages((prev) => [...prev, userMessage, aiMessage])
    setPrompt("")
    setGameStyle("")
  }

  const inputSection = (
    <div className={`w-full max-w-5xl mx-auto flex items-center gap-2 px-4`}>
      <Input
        placeholder="Enter your prompt..."
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        className="h-12 bg-[rgba(30,30,30,0.5)] border-white/[0.05] text-white flex-1"
      />
      <Select value={gameStyle} onValueChange={setGameStyle}>
        <SelectTrigger className="h-12 w-[200px] bg-[rgba(30,30,30,0.5)] border-white/[0.05] text-white">
          <SelectValue placeholder="Select game style" />
        </SelectTrigger>
        <SelectContent align="start" className="bg-neutral-900 border-white/[0.05]">
          {gameStyles.map((style) => (
            <SelectItem
              key={style.value}
              value={style.value}
              className="text-white hover:bg-white/[0.08] transition-colors text-left"
            >
              {style.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button
        variant="outline"
        size="icon"
        onClick={() => setIsSettingsOpen(true)}
        className="h-12 w-12 bg-[rgba(30,30,30,0.5)] border-white/[0.05] text-white"
      >
        <Settings2 className="h-5 w-5" />
      </Button>
      <Button
        onClick={handleSubmit}
        disabled={!prompt || !gameStyle}
        className="h-12 px-8 bg-white text-black hover:bg-white/90"
      >
        Send
      </Button>
    </div>
  )

  return (
    <div className="flex flex-col h-full bg-black">
      {isInputFixed ? (
        <>
          <div className="flex-1 overflow-y-auto pb-[76px]">
            <div className="space-y-6 pt-4">
              {messages.map((message, index) =>
                message.type === "user" ? (
                  <ChatMessage key={`user-${index}`} message={message.content} user={mockUser} />
                ) : (
                  <ChatWidget
                    key={`ai-${index}`}
                    {...message.content}
                    isLatest={index === messages.length - 1}
                    explicitlyOpened={expandedWidgets.has(index)}
                    onExpandChange={(isExpanded) => handleWidgetExpand(index, isExpanded)}
                  />
                ),
              )}
            </div>
          </div>
          <div className="fixed bottom-0 left-64 right-0 border-t border-white/[0.05] bg-black p-4">{inputSection}</div>
        </>
      ) : (
        <div className="flex flex-col h-[calc(100vh-8rem)]">
          <div className="flex-[2]" />
          <div>{inputSection}</div>
          <div className="flex-[2]" />
        </div>
      )}
      <AdvancedSettings open={isSettingsOpen} onOpenChange={setIsSettingsOpen} />
    </div>
  )
}

