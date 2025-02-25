import { NextResponse } from "next/server"
import { userManager } from "@/lib/auth"

export async function GET(request: Request) {
  try {
    if (!userManager) {
      throw new Error("UserManager not initialized")
    }

    await userManager.signinRedirectCallback()
    return NextResponse.redirect(new URL("/experiments", process.env.NEXT_PUBLIC_BASE_URL!))
  } catch (error) {
    console.error("Error handling Cognito callback:", error)
    return NextResponse.redirect(new URL("/", process.env.NEXT_PUBLIC_BASE_URL!))
  }
}

