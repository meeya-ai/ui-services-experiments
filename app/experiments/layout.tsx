// app/experiments/layout.tsx
"use client"

import { useAuth } from "@/contexts/AuthContext"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import ClientOnlyWrapper from "@/components/client-only-wrapper"
import { Sidebar } from "@/components/sidebar"
import { UserMenu } from "@/components/user-menu" // Missing import for UserMenu

export default function ExperimentsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { user, status, isInitializing } = useAuth() // Missing 'user' from the destructured values
  const router = useRouter()

  useEffect(() => {
    if (!isInitializing && status !== "authenticated") {
      router.push("/login")
    }
  }, [isInitializing, status, router])

  if (isInitializing) {
    return (
      <div className="flex h-screen items-center justify-center">
        <p>Loading authentication...</p>
      </div>
    )
  }

  if (status !== "authenticated") {
    return null
  }

  return (
    <div className="flex h-screen bg-black text-white">
      <Sidebar user={user} />
      <div className="flex-1 flex flex-col">
        <header className="h-14 flex items-center justify-between px-6 border-b border-neutral-800">
          <h1 className="text-xl font-semibold">Experiments</h1>
          <UserMenu />
        </header>
        <main className="flex-1 overflow-auto p-6">
          <ClientOnlyWrapper>{children}</ClientOnlyWrapper>
        </main>
      </div>
    </div>
  )
}