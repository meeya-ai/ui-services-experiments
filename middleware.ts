import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export function middleware(request: NextRequest) {
  // Implement your own authentication check here
  // For now, we'll just allow all requests
  return NextResponse.next()
}

export const config = {
  matcher: ["/experiments/:path*", "/api/:path*"],
}

