"use client"

import type React from "react"
import { createContext, useState, useEffect, useContext } from "react"
import { type User, login, getSession, signOutRedirect } from "@/lib/auth"

interface AuthContextType {
  user: User | null
  signIn: () => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    const checkSession = async () => {
      const session = await getSession()
      if (session?.user) {
        setUser(session.user)
      }
    }
    checkSession()
  }, [])

  const signIn = async () => {
    try {
      await login()
    } catch (error) {
      console.error("Error signing in:", error)
    }
  }

  const signOut = async () => {
    try {
      await signOutRedirect()
      setUser(null)
    } catch (error) {
      console.error("Error signing out:", error)
    }
  }

  return <AuthContext.Provider value={{ user, signIn, signOut }}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}

