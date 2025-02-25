import { getSession } from "@auth0/nextjs-auth0/edge"
import { NextResponse } from "next/server"

export const GET = async (req: Request) => {
  const res = new NextResponse()
  const session = await getSession(req, res)

  if (session?.user) {
    return NextResponse.json({ user: session.user })
  } else {
    return new NextResponse("Not authenticated", { status: 401 })
  }
}

