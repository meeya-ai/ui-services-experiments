import { getSession } from "@auth0/nextjs-auth0"
import { redirect } from "next/navigation"
import { Button } from "@/components/ui/button"
import Image from "next/image"

export default async function LoginPage() {
  const session = await getSession()

  if (session) {
    redirect("/experiments")
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background">
      <div className="mb-8">
        <Image
          src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/logo-tw7zrx7yR36Vez9KwtcNsOibVYu0Mf.png"
          alt="Meeya Logo"
          width={200}
          height={60}
          priority
        />
      </div>
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <h2 className="mt-6 text-3xl font-bold tracking-tight">Welcome to Meeya</h2>
          <p className="mt-2 text-sm text-muted-foreground">Sign in to start creating playable ads</p>
        </div>
        <div className="mt-8">
          <Button asChild className="w-full">
            <a href="/api/auth/login">Sign in with Auth0</a>
          </Button>
        </div>
      </div>
    </div>
  )
}

