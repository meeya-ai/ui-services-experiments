import { login } from "@/lib/auth"
import { NextResponse } from "next/server"

export async function GET() {
  login()
  return NextResponse.redirect(new URL("/experiments", process.env.NEXT_PUBLIC_BASE_URL))
}

