"use client"
import { useState, useEffect, useRef } from "react"
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Maximize2, Minimize2 } from "lucide-react"

// Import Prism core and the CSS theme
import Prism from "prismjs"
import "prismjs/themes/prism-tomorrow.css"

// Import YAML language support
import "prismjs/components/prism-yaml"
import "prismjs/components/prism-json"
import "prismjs/components/prism-markdown"

interface ArtifactProps {
  name: string
  content: string
  contentType: string
  phase: string
  isExpanded?: boolean
  onToggleExpand?: (isExpanded: boolean) => void
}

export function Artifact({
  name,
  content,
  contentType,
  phase,
  isExpanded = false,
  onToggleExpand
}: ArtifactProps) {
  const [localExpanded, setLocalExpanded] = useState(isExpanded)
  const codeRef = useRef<HTMLElement>(null)
  
  // Use either controlled or uncontrolled expansion state
  const effectiveIsExpanded = isExpanded !== undefined ? isExpanded : localExpanded

  useEffect(() => {
    // Update local state when prop changes
    if (isExpanded !== undefined) {
      setLocalExpanded(isExpanded)
    }
  }, [isExpanded])

  useEffect(() => {
    if (codeRef.current && effectiveIsExpanded) {
      Prism.highlightElement(codeRef.current)
    }
  }, [content, effectiveIsExpanded])

  const toggleExpand = () => {
    const newExpandedState = !effectiveIsExpanded
    
    // Update local state if uncontrolled
    if (isExpanded === undefined) {
      setLocalExpanded(newExpandedState)
    }
    
    // Notify parent component
    if (onToggleExpand) {
      onToggleExpand(newExpandedState)
    }
  }

  const getContentTypeBadgeClasses = () => {
    const type = contentType.split("/")[1] || contentType
    const classes = {
      yaml: "bg-purple-900/30 text-purple-400 border-purple-500/20",
      plain: "bg-neutral-700 text-white/80 border-white/10",
      markdown: "bg-green-900/30 text-green-400 border-green-500/20",
      json: "bg-amber-900/30 text-amber-400 border-amber-500/20",
      code: "bg-cyan-900/30 text-cyan-400 border-cyan-500/20"
    }
    return classes[type as keyof typeof classes] || "bg-neutral-700 text-white/80 border-white/10"
  }

  const getPhaseBadgeClasses = () => {
    const phaseLower = phase.toLowerCase()
    if (phaseLower.includes("draft")) return "bg-blue-900/30 text-blue-400 border-blue-500/20"
    if (phaseLower.includes("plan")) return "bg-indigo-900/30 text-indigo-400 border-indigo-500/20"
    if (phaseLower.includes("scene")) return "bg-teal-900/30 text-teal-400 border-teal-500/20"
    return "bg-blue-900/30 text-blue-400 border-blue-500/20"
  }

  // Map content type to a Prism language class
  const getPrismLanguage = () => {
    switch (contentType) {
      case "application/yaml":
        return "language-yaml"
      case "application/json":
        return "language-json"
      case "text/markdown":
        return "language-markdown"
      case "text/plain":
      default:
        return "language-text"
    }
  }

  // Check if content is a single link
  const isSingleLink = () => {
    if (contentType !== "text/plain") return false
    const trimmedContent = content.trim()
    const urlRegex = /^https?:\/\/\S+$/
    return urlRegex.test(trimmedContent)
  }

  const renderContent = () => {
    // Render a download link if it's a single URL in plain text.
    if (isSingleLink()) {
      const trimmedContent = content.trim()
      return (
        <div className="bg-neutral-900 rounded-md p-4 overflow-auto">
          <a
            href={trimmedContent}
            download
            className="text-blue-400 underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            Download file
          </a>
        </div>
      )
    }

    return (
      <div className="bg-neutral-900 rounded-md p-4 overflow-auto">
        <pre className="overflow-visible">
          <code ref={codeRef} className={getPrismLanguage()}>
            {content}
          </code>
        </pre>
      </div>
    )
  }

  return (
    <Card className="bg-neutral-800 border-white/10 shadow-lg mb-4 rounded-lg overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between py-3 px-4">
        <CardTitle className="text-white text-base font-medium">{name}</CardTitle>
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className={`text-xs border ${getContentTypeBadgeClasses()}`}>
            {contentType.split("/")[1] || contentType}
          </Badge>
          <Badge variant="outline" className={`text-xs border ${getPhaseBadgeClasses()}`}>
            {phase}
          </Badge>
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleExpand}
            className="h-8 w-8 p-0 hover:bg-white/10"
          >
            {effectiveIsExpanded ? (
              <Minimize2 className="h-4 w-4 text-white" />
            ) : (
              <Maximize2 className="h-4 w-4 text-white" />
            )}
          </Button>
        </div>
      </CardHeader>
      {effectiveIsExpanded && <CardContent className="pt-0 pb-4">{renderContent()}</CardContent>}
    </Card>
  )
}
