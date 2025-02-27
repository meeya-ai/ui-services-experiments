"use client"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { useState, useEffect, useRef } from "react"
import { ChevronDown, ChevronUp, Minimize, MessageSquare } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import ReactMarkdown from "react-markdown"
import type { Field, Phase } from "./chat-provider"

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
  const [phases, setPhases] = useState<Phase[]>([])
  const [activePhase, setActivePhase] = useState<Phase | null>(null)
  const [startTimes, setStartTimes] = useState<Record<string, number>>({})
  const [elapsedTimes, setElapsedTimes] = useState<Record<string, string>>({})
  const timerRef = useRef<NodeJS.Timeout | null>(null)
  const [expandedFields, setExpandedFields] = useState<Record<string, boolean>>({})
  const [showThoughts, setShowThoughts] = useState<Record<number, boolean>>({})

  useEffect(() => {
    const safePhases = Array.isArray(initialPhases) ? initialPhases : []
    setPhases(safePhases)

    const currentPhase = safePhases.find((p) => p.status === "in_progress") || safePhases[safePhases.length - 1]
    setActivePhase(currentPhase || null)

    if (explicitlyOpened) {
      setExpandedPhases(new Set(safePhases.map((_, index) => index)))
    }

    const failedPhaseIndexes = safePhases
      .map((phase, index) => (phase.status === "failed" ? index : -1))
      .filter((index) => index !== -1)

    if (failedPhaseIndexes.length > 0) {
      setExpandedPhases((prev) => {
        const next = new Set(prev)
        failedPhaseIndexes.forEach((index) => next.add(index))
        return next
      })
    }

    setStartTimes(prevStartTimes => {
      const newStartTimes = { ...prevStartTimes }
      safePhases.forEach((phase) => {
        if (phase.status === "in_progress" && !newStartTimes[phase.name]) {
          newStartTimes[phase.name] = Date.now()
        }
      })
      return newStartTimes
    })
  }, [initialPhases, explicitlyOpened])

  useEffect(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
    }

    timerRef.current = setInterval(() => {
      setElapsedTimes(prevElapsedTimes => {
        const newElapsedTimes: Record<string, string> = {}

        Object.entries(startTimes).forEach(([phaseName, startTime]) => {
          const phase = phases.find((p) => p.name === phaseName)
          if (phase && phase.status === "in_progress") {
            const elapsed = Date.now() - startTime
            newElapsedTimes[phaseName] = formatElapsedTime(elapsed)
          } else if (phase) {
            newElapsedTimes[phaseName] = prevElapsedTimes[phaseName] || "0s"
          }
        })

        return newElapsedTimes
      })
    }, 1000)

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
    }
  }, [phases, startTimes])

  const formatElapsedTime = (ms: number): string => {
    const seconds = Math.floor(ms / 1000)
    if (seconds < 60) return `${seconds}s`
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes}m ${remainingSeconds}s`
  }

  const handleExpand = (index: number) => {
    setExpandedPhases((prev) => {
      const next = new Set(prev)
      if (next.has(index)) {
        next.delete(index)
      } else {
        next.add(index)
      }

      if (onExpandChange) {
        onExpandChange(next.size > 0)
      }

      return next
    })
  }

  const collapseAll = () => {
    setExpandedPhases(new Set())
    if (onExpandChange) {
      onExpandChange(false)
    }
  }

  const getStatusColor = (status: Phase["status"]) => {
    switch (status) {
      case "complete":
        return "bg-green-500/20 text-green-500 border-green-500/20"
      case "in_progress":
        return "bg-blue-500/20 text-blue-500 border-blue-500/20 animate-pulse"
      case "failed":
        return "bg-red-500/20 text-red-500 border-red-500/20"
      case "pending":
      default:
        return "bg-neutral-500/20 text-neutral-500 border-neutral-500/20"
    }
  }

  const getStatusLabel = (status: Phase["status"]) => {
    switch (status) {
      case "complete":
        return "Done"
      case "in_progress":
        return "Running"
      case "failed":
        return "Failed"
      case "pending":
        return "Pending"
      default:
        return status
    }
  }

  const toggleFieldExpansion = (fieldId: string) => {
    setExpandedFields((prev) => ({
      ...prev,
      [fieldId]: !prev[fieldId],
    }))
  }

  const renderField = (field: Field, phaseIndex: number, fieldIndex: number) => {
    const fieldId = `${phaseIndex}-${fieldIndex}-${field.name}`
    const isExpanded = expandedFields[fieldId]
    
    // Added null/undefined check for field.value
    const fieldValue = field.value || ''
    const needsTruncation = fieldValue.length > 100

    // Calculate the maximum label length with null safety
    const maxLabelLength = Math.max(
      ...phases
        .filter(phase => Array.isArray(phase.fields))
        .flatMap(phase => phase.fields
          .filter(f => f && f.name)
          .map(f => f.name.length || 0)
        ),
      0 // Fallback in case the array is empty
    )

    // Set the label width to be 2 characters more than the max length
    const labelWidth = `${maxLabelLength + 2}ch`

    return (
      <div key={fieldId} className="text-sm">
        <div className="group flex items-start">
          <span className="text-neutral-400 flex-shrink-0" style={{ width: labelWidth }}>
            {field.name}
          </span>
          <div className="flex-1 min-w-0">
            <div
              className={`${needsTruncation && !isExpanded ? "line-clamp-2" : ""} ${
                needsTruncation ? "cursor-pointer hover:text-white/90" : ""
              }`}
              onClick={() => needsTruncation && toggleFieldExpansion(fieldId)}
            >
              {fieldValue}
            </div>
            {needsTruncation && (
              <button
                onClick={() => toggleFieldExpansion(fieldId)}
                className="text-xs text-neutral-500 hover:text-white mt-1"
              >
                {isExpanded ? "Show less" : "Show more"}
              </button>
            )}
          </div>
        </div>
      </div>
    )
  }

  const getThoughtsMarkdown = (phase: Phase) => {
    // Add null check for phase.fields
    const fields = Array.isArray(phase.fields) ? phase.fields : []
    const thoughtFields = fields.filter(f => f && f.name && f.name.toLowerCase().startsWith("thought"))
    let markdown = ""

    if (thoughtFields.length > 0) {
      markdown += "### Thoughts\n\n"
      thoughtFields.forEach((field) => {
        markdown += `- **${field.name}**: ${field.value || ''}\n`
      })
    }

    if (phase.reasoning) {
      markdown += "\n### Reasoning\n\n"
      markdown += phase.reasoning
    }

    return markdown
  }

  const renderPhase = (phase: Phase, index: number) => {
    // Add null check for phase.fields
    const fields = Array.isArray(phase.fields) ? phase.fields : []
    const regularFields = fields.filter(f => f && f.name && !f.name.toLowerCase().startsWith("thought"))
    const thoughtsMarkdown = getThoughtsMarkdown(phase)

    return (
      <div
        key={index}
        className={`border rounded-md overflow-hidden shadow-[0_0_15px_rgba(255,255,255,0.05)] mb-4 ${
          phase.status === "failed" ? "border-red-500/30" : "border-white/20"
        }`}
      >
        <div onClick={() => handleExpand(index)} className="flex items-center justify-between p-3 bg-white/5 cursor-pointer">
          <div className="flex items-center space-x-3">
            <span className="text-sm">{phase.name}</span>
            <Badge variant="outline" className={`text-[10px] px-2 py-0 h-5 ${getStatusColor(phase.status)}`}>
              {getStatusLabel(phase.status)}
            </Badge>
          </div>
          <button className="text-neutral-400 hover:text-white transition-colors">
            {expandedPhases.has(index) ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
        </div>

        {expandedPhases.has(index) && (
          <div className="p-3 space-y-3">
            <div className="space-y-2">
              {regularFields.map((field, fieldIndex) => renderField(field, index, fieldIndex))}
            </div>

            {phase.error_message && phase.status === "failed" && (
              <div className="mt-2 p-2 bg-red-900/20 rounded text-xs text-red-400 font-mono">
                Error: {phase.error_message}
              </div>
            )}

            {thoughtsMarkdown && thoughtsMarkdown.trim() !== "" && (
              <div className="mt-4">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowThoughts((prev) => ({ ...prev, [index]: !prev[index] || false }))}
                  className="w-full justify-between bg-neutral-900/50 hover:bg-neutral-900"
                >
                  <div className="flex items-center">
                    <MessageSquare className="h-4 w-4 mr-2" />
                    Thoughts & Reasoning
                  </div>
                  {showThoughts[index] ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </Button>
                {showThoughts[index] && (
                  <Card className="mt-2 p-3 bg-neutral-900/50 border-neutral-800">
                    <div className="prose prose-invert prose-sm max-w-none text-white">
                      <ReactMarkdown>{thoughtsMarkdown}</ReactMarkdown>
                    </div>
                  </Card>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    )
  }

  const visiblePhases = phases.filter((phase) => phase.status !== "pending")

  return (
    <div className="space-y-1">
      <div className="flex items-start space-x-4">
        <Avatar className="h-10 w-10">
          <AvatarFallback className="text-lg">🤖</AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-center mb-1">
            <div className="text-sm text-white font-medium">Meeya</div>
            {visiblePhases.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={collapseAll}
                className="h-6 px-2 text-xs text-neutral-400 hover:text-white"
              >
                <Minimize className="h-3 w-3 mr-1" />
                Collapse All
              </Button>
            )}
          </div>

          {(!visiblePhases || visiblePhases.length === 0) && (
            <div className="text-neutral-400 text-sm">
              <div className="p-2 bg-neutral-800 rounded-md">
                <div className="animate-pulse">Initializing response...</div>
              </div>
            </div>
          )}

          {activePhase?.reasoning && activePhase.status === "in_progress" && (
            <div className="text-neutral-400/80 text-sm font-mono mb-4">{activePhase.reasoning}</div>
          )}

          {visiblePhases && visiblePhases.map((phase, index) => renderPhase(phase, index))}
        </div>
      </div>
    </div>
  )
}