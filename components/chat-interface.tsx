"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Settings2 } from "lucide-react"
import { AdvancedSettings } from "@/components/advanced-settings"
import { ChatWidget } from "@/components/chat-widget"
import { ChatMessage } from "@/components/chat-message"
import { Textarea } from "@/components/ui/textarea"
import { motion, AnimatePresence } from "framer-motion"

const gameStyles = [
  { value: "hidden_objects", label: "Hidden Objects" },
  { value: "narrative_choices", label: "Narrative Choices" },
  { value: "dress_up_select", label: "Dress Up Select" },
]

const placeholders = [
  "You can be specific: Annie needs to help her friend, Kate, win back the love of her life at the school dance in a dress up game",
  "Or broad: pirate romance",
  "Or anywhere in between: female intruder hears noise and must defend herself",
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
  const [placeholderIndex, setPlaceholderIndex] = useState(0)
  const [isFocused, setIsFocused] = useState(false)
  const [isPromptSubmitted, setIsPromptSubmitted] = useState(false)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const messageIndexRef = useRef(0)

  useEffect(() => {
    setIsInputFixed(messages.length > 0)
  }, [messages])

  useEffect(() => {
    let intervalId: NodeJS.Timeout | null = null

    if (!isFocused && !isPromptSubmitted && prompt === "") {
      intervalId = setInterval(() => {
        setPlaceholderIndex((prevIndex) => (prevIndex + 1) % placeholders.length)
      }, 5000)
    }

    return () => {
      if (intervalId) {
        clearInterval(intervalId)
      }
    }
  }, [isFocused, isPromptSubmitted, prompt])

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

  const updatePhase = (phases: any[], phaseIndex: number, updates: any) => {
    return phases.map((phase, index) => {
      if (index === phaseIndex) {
        return { ...phase, ...updates }
      }
      return phase
    })
  }

  const handleSubmit = async () => {
    if (!prompt || !gameStyle) return
    setIsPromptSubmitted(true)
    messageIndexRef.current = messages.length + 1

    // Add user message
    const userMessage = {
      type: "user",
      content: {
        prompt,
        gameStyle,
      },
    }

    // Initial state with only Understanding Request phase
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
        ],
      },
    }

    setMessages((prev) => [...prev, userMessage, aiMessage])
    setPrompt("")
    setGameStyle("")

    // After 3 seconds, complete Understanding Request and start Planning Structure
    setTimeout(() => {
      setMessages((prev) => {
        const lastMessage = { ...prev[prev.length - 1] }
        lastMessage.content.phases = [
          {
            name: "Understanding Request",
            status: "complete",
            fields: [
              { name: "Complexity", value: "Medium" },
              { name: "Style Match", value: "High" },
              { name: "Estimated Scenes", value: "5-7" },
              {
                name: "Analysis",
                value:
                  "Prompt analyzed:\n- Game style: Narrative Choices\n- Complexity: Medium\n- Theme: Generic\n- Estimated scenes: 5-7",
              },
            ],
            timestamp: "3s",
            reasoning: null,
          },
          {
            name: "Planning Structure",
            status: "in_progress",
            fields: [],
            timestamp: "3s",
            reasoning: "Developing narrative framework and scene sequence...",
          },
        ]
        return [...prev.slice(0, -1), lastMessage]
      })
    }, 3000)

    // After 6 seconds, complete Planning Structure and start Generating Content
    setTimeout(() => {
      setMessages((prev) => {
        const lastMessage = { ...prev[prev.length - 1] }
        lastMessage.content.phases = [
          {
            name: "Understanding Request",
            status: "complete",
            fields: [
              { name: "Complexity", value: "Medium" },
              { name: "Style Match", value: "High" },
              { name: "Estimated Scenes", value: "5-7" },
              {
                name: "Analysis",
                value:
                  "Prompt analyzed:\n- Game style: Narrative Choices\n- Complexity: Medium\n- Theme: Generic\n- Estimated scenes: 5-7",
              },
            ],
            timestamp: "3s",
            reasoning: null,
          },
          {
            name: "Planning Structure",
            status: "complete",
            fields: [
              { name: "Total Scenes", value: "6" },
              { name: "Key Interactions", value: "4" },
              { name: "Narrative Style", value: "Linear" },
              {
                name: "Structure",
                value:
                  "Structure planned:\n- 6 scenes with progressive difficulty\n- 4 key player interactions\n- Linear narrative progression",
              },
            ],
            timestamp: "6s",
            reasoning: null,
          },
          {
            name: "Generating Content",
            status: "in_progress",
            fields: [],
            timestamp: "6s",
            reasoning: "Creating detailed scene descriptions and object placements...",
          },
        ]
        return [...prev.slice(0, -1), lastMessage]
      })
    }, 6000)
  }

  const formatPlaceholder = (text: string) => {
    const [bold, rest] = text.split(": ")
    return (
      <span>
        <strong>{bold}:</strong> {rest}
      </span>
    )
  }

  const inputSection = (
    <div className="w-full max-w-5xl mx-auto space-y-4 px-4">
      <div className="relative">
        <Textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          className="min-h-[80px] bg-[rgba(30,30,30,0.5)] border-white/[0.05] text-white resize-none"
          placeholder={isFocused || isPromptSubmitted || prompt !== "" ? "Storyboard Prompt" : ""}
        />
        {!isFocused && !isPromptSubmitted && prompt === "" && (
          <AnimatePresence mode="wait">
            <motion.div
              key={placeholderIndex}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 0.5, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="absolute top-2 left-3 text-white/50 pointer-events-none"
            >
              {formatPlaceholder(placeholders[placeholderIndex])}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
      <div className="flex gap-2">
        <Select value={gameStyle} onValueChange={setGameStyle} className="flex-1">
          <SelectTrigger className="h-12 bg-[rgba(30,30,30,0.5)] border-white/[0.05] text-white">
            <SelectValue placeholder="Select game style" />
          </SelectTrigger>
          <SelectContent className="bg-neutral-900 border-white/[0.05]">
            {gameStyles.map((style) => (
              <SelectItem
                key={style.value}
                value={style.value}
                className="text-white hover:bg-white/[0.08] transition-colors"
              >
                {style.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          variant="outline"
          onClick={() => setIsSettingsOpen(true)}
          className="h-12 bg-[rgba(30,30,30,0.5)] border-white/[0.05] text-white flex-none px-4"
        >
          <Settings2 className="h-5 w-5 mr-2" />
          Customize
        </Button>
        <Button
          onClick={handleSubmit}
          disabled={!prompt || !gameStyle}
          className="h-12 px-8 bg-white text-black hover:bg-white/90 flex-none"
        >
          Send
        </Button>
      </div>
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
        <div className="flex flex-col h-[calc(100vh-8rem)] justify-center items-center">
          <h1 className="text-4xl font-bold mb-8 text-white">What's your vision?</h1>
          {inputSection}
        </div>
      )}
      <AdvancedSettings open={isSettingsOpen} onOpenChange={setIsSettingsOpen} />
    </div>
  )
}

