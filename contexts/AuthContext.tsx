// contexts/AuthContext.tsx
"use client"

import { createContext, useContext, ReactNode, useState, useEffect } from "react"
import { useSession, signIn as nextAuthSignIn, signOut as nextAuthSignOut } from "next-auth/react"

interface AuthContextType {
  user: any
  status: "loading" | "authenticated" | "unauthenticated"
  signIn: () => Promise<void>
  signOut: () => Promise<void> // Add this line
  isInitializing: boolean
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  status: "loading",
  signIn: async () => {},
  signOut: async () => {}, // Add this line
  isInitializing: true
})

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data: session, status } = useSession()
  const [isInitializing, setIsInitializing] = useState(true)

  // Add signIn function to the context
  const signIn = async () => {
    await nextAuthSignIn("cognito", { callbackUrl: "/experiments" })
  }

  // Add signOut function to the context
  const signOut = async () => {
    await nextAuthSignOut({ callbackUrl: "/" })
  }

  useEffect(() => {
    // This will run once when the status changes from "loading"
    if (status !== "loading") {
      setIsInitializing(false)
    }
  }, [status])

  return (
    <AuthContext.Provider 
      value={{ 
        user: session?.user || null, 
        status: status,
        signIn,
        signOut, // Add this line
        isInitializing
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}