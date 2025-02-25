import type { UserManager } from "oidc-client-ts"

export interface User {
  id: string
  name: string
  email: string
  profile?: {
    name?: string
    email?: string
  }
}

let userManager: UserManager | null = null

export const initAuth = async () => {
  if (typeof window !== "undefined" && !userManager) {
    const { UserManager } = await import("oidc-client-ts")

    // Match the exact environment variable names
    const requiredEnvVars = {
      authority: process.env.NEXT_PUBLIC_COGNITO_AUTHORITY,
      client_id: process.env.NEXT_PUBLIC_COGNITO_CLIENT_ID, // Changed from clientId to client_id
      domain: process.env.NEXT_PUBLIC_COGNITO_DOMAIN,
      baseUrl: process.env.NEXT_PUBLIC_BASE_URL || window.location.origin,
    }

    // Log missing environment variables in development
    if (process.env.NODE_ENV === "development") {
      Object.entries(requiredEnvVars).forEach(([key, value]) => {
        if (!value) {
          console.error(`Missing environment variable for auth: ${key}`)
        }
      })
    }

    userManager = new UserManager({
      authority: requiredEnvVars.authority,
      client_id: requiredEnvVars.client_id, // Changed from clientId to client_id
      redirect_uri: `${requiredEnvVars.baseUrl}/api/auth/callback/cognito`,
      post_logout_redirect_uri: requiredEnvVars.baseUrl,
      response_type: "code",
      scope: "email openid phone",
      loadUserInfo: true,
      monitorSession: true,
      metadata: {
        authorization_endpoint: `${requiredEnvVars.domain}/oauth2/authorize`,
        token_endpoint: `${requiredEnvVars.domain}/oauth2/token`,
        end_session_endpoint: `${requiredEnvVars.domain}/logout`,
        userinfo_endpoint: `${requiredEnvVars.domain}/oauth2/userInfo`,
      },
    })

    // Set up event listeners for debugging in development
    if (process.env.NODE_ENV === "development") {
      userManager.events.addUserLoaded((user) => {
        console.log("User loaded:", user)
      })
      userManager.events.addSilentRenewError((error) => {
        console.error("Silent renew error:", error)
      })
      userManager.events.addUserSignedOut(() => {
        console.log("User signed out")
      })
    }
  }
  return userManager
}

export const login = async () => {
  const manager = await initAuth()
  if (manager) {
    try {
      await manager.signinRedirect()
    } catch (error) {
      console.error("Login error:", error)
      throw error
    }
  } else {
    throw new Error("UserManager is not initialized")
  }
}

export const logout = async () => {
  const manager = await initAuth()
  if (manager) {
    try {
      await manager.signoutRedirect()
    } catch (error) {
      console.error("Logout error:", error)
      throw error
    }
  } else {
    throw new Error("UserManager is not initialized")
  }
}

export const getSession = async (): Promise<{ user: User } | null> => {
  const manager = await initAuth()
  if (manager) {
    try {
      const oidcUser = await manager.getUser()
      if (oidcUser) {
        const user: User = {
          id: oidcUser.profile.sub,
          name: oidcUser.profile.name || "",
          email: oidcUser.profile.email || "",
          profile: oidcUser.profile,
        }
        return { user }
      }
    } catch (error) {
      console.error("Get session error:", error)
    }
  }
  return null
}

export const signOutRedirect = async () => {
  if (typeof window !== "undefined") {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || window.location.origin
    const clientId = process.env.NEXT_PUBLIC_COGNITO_CLIENT_ID
    const cognitoDomain = process.env.NEXT_PUBLIC_COGNITO_DOMAIN

    if (!clientId || !cognitoDomain) {
      throw new Error("Missing required environment variables for sign out")
    }

    window.location.href = `${cognitoDomain}/logout?client_id=${clientId}&logout_uri=${encodeURIComponent(baseUrl)}`
  }
}

