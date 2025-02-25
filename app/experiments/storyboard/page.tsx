"use client"

import { useEffect, useState } from "react"
import { AlphaWarning } from "@/components/alpha-warning"
import { ChatInterface } from "@/components/chat-interface"

export default function StoryboardPage() {
  const [showWarning, setShowWarning] = useState(true)

  useEffect(() => {
    const hasSeenWarning = localStorage.getItem("hasSeenAlphaWarning")
    if (hasSeenWarning) {
      setShowWarning(false)
    }
  }, [])

  const handleWarningClose = () => {
    localStorage.setItem("hasSeenAlphaWarning", "true")
    setShowWarning(false)
  }

  return (
    <>
      <AlphaWarning open={showWarning} onOpenChange={handleWarningClose} />
      <ChatInterface />
    </>
  )
}

