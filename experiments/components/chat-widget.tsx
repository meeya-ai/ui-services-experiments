"use client"

import { useState, useEffect } from "react"
import { ChevronDown, ChevronUp } from "lucide-react"
import { Badge } from "@/components/ui/badge"

interface Field {
  name: string
  value: string
}

interface Phase {
  name: string
  status: "complete" | "in_progress" | "pending"
  fields: Field[]
  timestamp: string
  reasoning?: string
}

interface ChatWidgetProps {
  title: string
  phases: Phase[]
  isLatest?: boolean
  onExpandChange?: (isExpanded: boolean) => void
  explicitlyOpened?: boolean
}

export function ChatWidget({
  title,
  phases: initialPhases,
  isLatest = false,
  onExpandChange,
  explicitlyOpened = false,
}: ChatWidgetProps) {
  const [isExpanded, setIsExpanded] = useState(isLatest || explicitlyOpened)
  const [phases, setPhases] = useState(initialPhases)
  const [activePhase, setActivePhase] = useState<Phase | null>(null)
  const [fields, setFields] = useState<Field[]>([])

  useEffect(() => {
    const currentPhase = phases.find((p) => p.status === "in_progress")
    setActivePhase(currentPhase || null)
  }, [phases])

  const handleExpand = (expand: boolean) => {
    setIsExpanded(expand)
    onExpandChange?.(expand)
  }

  const getStatusColor = (status: Phase["status"]) => {
    switch (status) {
      case "complete":
        return "bg-green-500/20 text-green-500 border-green-500/20"
      case "in_progress":
        return "bg-blue-500/20 text-blue-500 border-blue-500/20 animate-pulse"
      case "pending":
        return "bg-neutral-500/20 text-neutral-500 border-neutral-500/20"
    }
  }

  const currentStatus = phases.find((p) => p.status === "in_progress")?.status || "complete"

  return (
    <div className="space-y-1 px-4">
      <div className="text-sm text-white font-medium px-12">{title}</div>
      <div className="flex space-x-4">
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-neutral-900 border border-white/20 flex items-center justify-center text-white font-semibold">
          M
        </div>
        <div className="flex-1 min-w-0">
          {activePhase?.reasoning && (
            <div className="text-neutral-400/80 text-xs font-mono mb-2 px-3">{activePhase.reasoning}</div>
          )}

          <div className="border border-white/20 rounded-md overflow-hidden shadow-[0_0_15px_rgba(255,255,255,0.05)]">
            <div className="flex items-center justify-between p-2">
              <div className="flex items-center space-x-3">
                <span className="text-sm">{activePhase?.name || phases[0].name}</span>
                <Badge variant="outline" className={`text-[10px] px-2 py-0 h-5 ${getStatusColor(currentStatus)}`}>
                  {currentStatus === "complete" ? "Done" : currentStatus === "in_progress" ? "Running" : "Pending"}
                </Badge>
              </div>
              <button
                onClick={() => handleExpand(!isExpanded)}
                className="text-neutral-400 hover:text-white transition-colors"
              >
                {isExpanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
              </button>
            </div>
            {isExpanded && fields.length > 0 && (
              <div className="border-t border-white/10 p-2">
                {fields.map((field, index) => (
                  <div key={index} className="text-xs">
                    <span className="text-neutral-400">{field.name}:</span> <span>{field.value}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

