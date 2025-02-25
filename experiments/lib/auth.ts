import { cookies } from "next/headers"

export interface User {
  id: string
  name: string
  email: string
  image?: string
}

const MOCK_USER: User = {
  id: "1",
  name: "Amrit Pandey",
  email: "amrit@meeya.ai",
}

export function getSession(): { user: User } | null {
  const isLoggedIn = cookies().get("logged_in")?.value === "true"
  return isLoggedIn ? { user: MOCK_USER } : null
}

export function login() {
  cookies().set("logged_in", "true", { maxAge: 60 * 60 * 24 }) // 1 day
}

export function logout() {
  cookies().delete("logged_in")
}

