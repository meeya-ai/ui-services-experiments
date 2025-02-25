"use client"

import type { User } from "@/lib/auth"
import Link from "next/link"
import Image from "next/image"
import { FlaskRoundIcon as Flask, Building2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { usePathname } from "next/navigation"

interface SidebarProps {
  user: User
}

export function Sidebar({ user }: SidebarProps) {
  const pathname = usePathname()
  const orgName = user.email.split("@")[1].split(".")[0]

  return (
    <div className="flex flex-col h-full w-64 bg-neutral-900/50 backdrop-blur-xl text-white font-sans border-r border-white/[0.08]">
      <div className="h-14 flex items-center px-6 border-b border-white/[0.08]">
        <div className="relative w-28">
          <Image
            src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/logo-tw7zrx7yR36Vez9KwtcNsOibVYu0Mf.png"
            alt="Meeya Logo"
            width={112}
            height={33}
            className="invert"
          />
          <div className="absolute inset-0 logo-glow"></div>
        </div>
      </div>
      <nav className="flex-1 p-4">
        <div className="text-sm font-medium text-neutral-400 mb-2 px-2">Experiments</div>
        <ul className="space-y-1">
          <li>
            <Link
              href="/experiments/storyboard"
              className={cn(
                "flex items-center h-8 text-sm px-2 rounded-md transition-all duration-200",
                "hover:bg-white/[0.08]",
                pathname.includes("/experiments/storyboard")
                  ? "bg-white/[0.08] text-white"
                  : "text-neutral-300 hover:text-white",
              )}
            >
              <Flask className="h-4 w-4 mr-2 flex-shrink-0" />
              <span className="truncate">Storyboard</span>
              <span className="ml-auto text-xs bg-yellow-500/20 text-yellow-500 px-1.5 py-0.5 rounded-full">α</span>
            </Link>
          </li>
        </ul>
      </nav>
      <div className="p-4 border-t border-white/[0.08]">
        <div className="flex items-center space-x-2 px-3 py-2 rounded-full bg-white/10 backdrop-blur-sm org-pill">
          <Building2 className="h-4 w-4 text-white/70" />
          <span className="text-sm font-medium text-white/70">{orgName}</span>
        </div>
      </div>
    </div>
  )
}

