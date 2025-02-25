import type React from "react"

export default function StoryboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Storyboard Designer</h1>
      {children}
    </div>
  )
}

