"use client"
import { useState, useEffect } from "react"
import { Artifact } from "./artifact"
import { Button } from "@/components/ui/button"
import { Minimize, Maximize } from "lucide-react"

interface CanvasProps {
    artifacts: Array<{
        name: string
        content: string
        contentType: string
        phase: string
    }>
}

export function Canvas({ artifacts }: CanvasProps) {
    const [expandedArtifacts, setExpandedArtifacts] = useState<Set<number>>(new Set())
    
    // Track if all artifacts should be expanded or collapsed
    const allExpanded = expandedArtifacts.size === artifacts.length
    const allCollapsed = expandedArtifacts.size === 0
    
    // Handle expand/collapse toggling for a specific artifact
    const handleToggleExpand = (index: number, isExpanded: boolean) => {
        setExpandedArtifacts((prev) => {
            const next = new Set(prev)
            if (isExpanded) {
                next.add(index)
            } else {
                next.delete(index)
            }
            return next
        })
    }
    
    // Handle "Expand All" / "Collapse All" button click
    const toggleAllArtifacts = () => {
        if (allExpanded || (!allCollapsed && expandedArtifacts.size > 0)) {
            // If all are expanded or some are expanded, collapse all
            setExpandedArtifacts(new Set())
        } else {
            // Otherwise, expand all
            setExpandedArtifacts(new Set(artifacts.map((_, i) => i)))
        }
    }

    return (
        <div className="p-4">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-white">Artifacts</h2>
                {artifacts.length > 0 && (
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={toggleAllArtifacts}
                        className="text-white/70 hover:text-white hover:bg-transparent text-xs font-normal"
                    >
                        {!allCollapsed ? (
                            <>
                                <Minimize className="h-3 w-3 mr-1 opacity-70" />
                                Collapse All
                            </>
                        ) : (
                            <>
                                <Maximize className="h-3 w-3 mr-1 opacity-70" />
                                Expand All
                            </>
                        )}
                    </Button>
                )}
            </div>

            <div className="space-y-4">
                {artifacts.map((artifact, index) => (
                    <Artifact
                        key={index}
                        name={artifact.name}
                        content={artifact.content}
                        contentType={artifact.contentType}
                        phase={artifact.phase}
                        isExpanded={expandedArtifacts.has(index)}
                        onToggleExpand={(isExpanded) => handleToggleExpand(index, isExpanded)}
                    />
                ))}

                {artifacts.length === 0 && <div className="text-center py-8 text-neutral-400">No artifacts generated yet</div>}
            </div>
        </div>
    )
}