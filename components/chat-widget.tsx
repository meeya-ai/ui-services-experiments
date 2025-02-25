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
  const [expandedPhases, setExpandedPhases] = useState<Set<number>>(new Set())
  const [phases, setPhases] = useState(initialPhases)
  const [activePhase, setActivePhase] = useState<Phase | null>(null)

  useEffect(() => {
    const currentPhase = phases.find((p) => p.status === "in_progress") || phases[phases.length - 1]
    setActivePhase(currentPhase)
    setPhases(initialPhases)

    // If explicitly opened, expand all phases
    if (explicitlyOpened) {
      setExpandedPhases(new Set(initialPhases.map((_, index) => index)))
    }
  }, [initialPhases, explicitlyOpened, phases])

  const handleExpand = (index: number) => {
    setExpandedPhases((prev) => {
      const next = new Set(prev)
      if (next.has(index)) {
        next.delete(index)
      } else {
        next.add(index)
      }
      return next
    })
    onExpandChange?.(expandedPhases.size > 0)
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

  const visiblePhases = phases.filter((phase) => phase.status !== "pending")

  return (
    <div className="space-y-1 px-4">
      <div className="flex items-start space-x-4">
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-neutral-900 border border-white/20 flex items-center justify-center text-base">
          🤖
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-sm text-white font-medium mb-1">{title}</div>
          {activePhase?.reasoning && activePhase.status === "in_progress" && (
            <div className="text-neutral-400/80 text-xs font-mono mb-4">{activePhase.reasoning}</div>
          )}

          {visiblePhases.map((phase, index) => (
            <div
              key={index}
              className="border border-white/20 rounded-md overflow-hidden shadow-[0_0_15px_rgba(255,255,255,0.05)] mb-4"
            >
              <div className="flex items-center justify-between p-2">
                <div className="flex items-center space-x-3">
                  <span className="text-sm">{phase.name}</span>
                  <Badge variant="outline" className={`text-[10px] px-2 py-0 h-5 ${getStatusColor(phase.status)}`}>
                    {phase.status === "complete" ? "Done" : "Running"}
                  </Badge>
                </div>
                <button
                  onClick={() => handleExpand(index)}
                  className="text-neutral-400 hover:text-white transition-colors"
                >
                  {expandedPhases.has(index) ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                </button>
              </div>
              {expandedPhases.has(index) && (
                <div className="border-t border-white/10 p-2">
                  {phase.fields.map((field, fieldIndex) => (
                    <div key={fieldIndex} className="text-xs">
                      <span className="text-neutral-400">{field.name}:</span> <span>{field.value}</span>
                    </div>
                  ))}
                  {phase.reasoning && phase.status === "complete" && (
                    <div className="mt-2 p-2 bg-neutral-800/50 rounded text-xs font-mono whitespace-pre-wrap">
                      {phase.reasoning}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

