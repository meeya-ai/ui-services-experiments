"use client"
import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { motion, AnimatePresence } from "framer-motion"
import { Settings } from "lucide-react"
import type { GameStyle } from "@/lib/langgraph-client"
import { AdvancedSettings } from "@/components/advanced-settings"

const gameStyles = [
  { value: "hidden_objects", label: "Hidden Objects" },
  { value: "narrative_choices", label: "Narrative Choices" },
  { value: "dress_up_pagination", label: "Dress Up Select" },
]

const placeholders = [
  "You can be specific: Annie needs to help her friend, Kate, win back the love of her life at the school dance in a dress up game",
  "Or broad: pirate romance",
  "Or anywhere in between: female intruder hears noise and must defend herself",
]

interface ChatInputProps {
  onSubmit: ({ prompt, gameStyle }: { prompt: string; gameStyle: GameStyle }) => void
  isLoading: boolean
  isPromptSubmitted: boolean
}

export const ChatInput = ({ onSubmit, isLoading, isPromptSubmitted }: ChatInputProps) => {
  const [prompt, setPrompt] = useState("")
  const [gameStyle, setGameStyle] = useState<GameStyle>("")
  const [placeholderIndex, setPlaceholderIndex] = useState(0)
  const [isFocused, setIsFocused] = useState(false)
  const [showAdvancedSettings, setShowAdvancedSettings] = useState(false)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    if (!isFocused && !isPromptSubmitted && prompt === "") {
      intervalRef.current = setInterval(() => {
        setPlaceholderIndex((prevIndex) => (prevIndex + 1) % placeholders.length)
      }, 5000)
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }
  }, [isFocused, isPromptSubmitted, prompt])

  const handleSubmit = () => {
    if (!prompt || !gameStyle) return
    onSubmit({ prompt, gameStyle })
    setPrompt("")
  }

  const formatPlaceholder = (text: string) => {
    const parts = text.split(": ")
    const bold = parts[0]
    const rest = parts.slice(1).join(": ")

    return (
      <span>
        <strong>{bold}:</strong> {rest}
      </span>
    )
  }

  return (
    <div className="space-y-2 bg-black/90 backdrop-blur-sm rounded-lg p-4 w-full">
      <h1 className="text-3xl font-semibold text-white mb-4 text-center">What do you want to create?</h1>
      <div className="relative flex-grow">
        <Textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          className="min-h-[4rem] max-h-[12rem] bg-[rgba(30,30,30,0.5)] border-white/[0.05] text-white resize-none"
          placeholder={isFocused || isPromptSubmitted || prompt !== "" ? "Storyboard Prompt" : ""}
          disabled={isLoading}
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
        <Select value={gameStyle} onValueChange={(value) => setGameStyle(value as GameStyle)} disabled={isLoading}>
          <SelectTrigger className="h-12 bg-[rgba(30,30,30,0.5)] border-white/[0.05] text-white">
            <SelectValue placeholder="Select genre" />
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
          onClick={() => setShowAdvancedSettings(true)}
          className="h-12 px-4 bg-[rgba(30,30,30,0.5)] border border-white/[0.05] text-white hover:bg-white/[0.08]"
          variant="outline"
        >
          <Settings className="h-4 w-4" />
          <span className="ml-2">Settings</span>
        </Button>

        <Button
          onClick={handleSubmit}
          disabled={!prompt || !gameStyle || isLoading}
          className="h-12 px-8 bg-white text-black hover:bg-white/90 flex-none"
        >
          {isLoading ? "Processing..." : "Send"}
        </Button>
      </div>

      {/* Positioning the AdvancedSettings component to be centered in the viewport */}
      <AdvancedSettings open={showAdvancedSettings} onOpenChange={setShowAdvancedSettings} />
    </div>
  )
}