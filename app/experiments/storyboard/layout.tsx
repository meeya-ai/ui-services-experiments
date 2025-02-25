import type React from "react"
import { Badge } from "@/components/ui/badge"

export default function StoryboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center space-x-2">
        <h1 className="text-2xl font-bold">Storyboard Designer</h1>
        <Badge variant="outline" className="bg-yellow-500/20 text-yellow-500 border-yellow-500/20">
          α
        </Badge>
      </div>
      {children}
    </div>
  )
}

