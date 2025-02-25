import type React from "react"
import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import { Sidebar } from "@/components/sidebar"
import { UserMenu } from "@/components/user-menu"

export default async function ExperimentsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getSession()

  if (!session) {
    redirect("/")
  }

  return (
    <div className="flex h-screen bg-black text-white">
      <Sidebar user={session.user} />
      <div className="flex-1 flex flex-col">
        <header className="h-14 flex items-center justify-between px-6 border-b border-neutral-800">
          <h1 className="text-xl font-semibold">Experiments</h1>
          <UserMenu user={session.user} />
        </header>
        <main className="flex-1 overflow-auto p-6">{children}</main>
      </div>
    </div>
  )
}

