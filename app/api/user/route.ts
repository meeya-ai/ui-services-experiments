import { NextResponse } from "next/server"
import { getSession } from "@/lib/auth"

export const GET = async (req: Request) => {
  const session = await getSession()

  if (session?.user) {
    return NextResponse.json({ user: session.user })
  } else {
    return new NextResponse("Not authenticated", { status: 401 })
  }
}

