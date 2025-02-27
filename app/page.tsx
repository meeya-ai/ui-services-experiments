"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { signIn, useSession } from "next-auth/react"
import { Button } from "@/components/ui/button"
import { AppConfig } from "@/config/app-config"
import { Mail } from "lucide-react"
import { Separator } from "@/components/ui/separator"

export default function LoginPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    // Only redirect if we're definitely authenticated
    if (status === "authenticated" && session) {
      router.push("/experiments")
    }
  }, [session, status, router])

  // Show loading state while determining auth
  if (status === "loading") {
    return <div className="flex min-h-screen items-center justify-center bg-black">
      <p className="text-white">Loading...</p>
    </div>
  }

  const appName = AppConfig?.app?.name || "App"
  const appLogo = AppConfig?.app?.logo || "/placeholder.svg"

  const handleSignIn = () => {
    signIn("cognito", { callbackUrl: "/experiments" })
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-black p-4">
      <div className="w-full max-w-md space-y-8 mt-20">
        <div className="flex justify-center">
          <div className="relative">
            <Image
              src={appLogo}
              alt={`${appName} Logo`}
              width={160}
              height={48}
              priority
              className="invert"
            />
            <div className="absolute inset-0 logo-glow"></div>
          </div>
        </div>
        <div className="mt-8 space-y-4">
          <Button
            variant="outline"
            className="w-full h-12 bg-[rgba(30,30,30,0.5)] border-white/[0.05] text-white hover:bg-white/[0.08] hover:border-white/[0.2] transition-all duration-200 active:transform active:scale-[0.98] hover:text-white"
            onClick={handleSignIn}
          >
            <Mail className="mr-2 h-5 w-5" />
            Sign in with Email
          </Button>
          <Separator className="my-4 bg-white/10" />
          <p className="text-center text-sm text-gray-400 mt-4">
            Only preapproved accounts are allowed to sign in.
            <br />
            To request an account, email{" "}
            <a href="mailto:amrit@meeya.ai" className="text-blue-400 hover:underline">
              amrit@meeya.ai
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}