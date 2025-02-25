import Link from "next/link"
import Image from "next/image"

export function MainNav() {
  return (
    <div className="flex items-center space-x-6 lg:space-x-8">
      <Link href="/experiments">
        <Image
          src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/logo-tw7zrx7yR36Vez9KwtcNsOibVYu0Mf.png"
          alt="Meeya Logo"
          width={120}
          height={36}
          priority
        />
      </Link>
    </div>
  )
}

