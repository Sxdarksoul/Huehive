"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"

interface User {
  id: string
  username: string
  name?: string
  age?: number
  dateOfBirth?: string
  email?: string
  profileImage?: string
}

interface AuthContextType {
  user: User | null
  login: (username: string, password: string) => Promise<boolean>
  register: (username: string, password: string) => Promise<boolean>
  logout: () => void
  updateProfile: (updates: Partial<User>) => void
  isLoading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Check for existing session on app load
    const checkExistingSession = () => {
      try {
        const savedUser = localStorage.getItem("huehive-user")
        const sessionToken = localStorage.getItem("huehive-session")

        if (savedUser && sessionToken) {
          const userData = JSON.parse(savedUser)
          console.log("Restoring user session:", userData.username)
          setUser(userData)
        }
      } catch (error) {
        console.error("Error checking existing session:", error)
        localStorage.removeItem("huehive-user")
        localStorage.removeItem("huehive-session")
      } finally {
        setIsLoading(false)
      }
    }

    checkExistingSession()
  }, [])

  const createSession = (userData: User) => {
    const sessionToken = {
      token: generateSessionToken(),
      timestamp: Date.now(),
      userId: userData.id,
      permanent: true,
    }

    console.log("Creating permanent session for user:", userData.username)
    setUser(userData)
    localStorage.setItem("huehive-user", JSON.stringify(userData))
    localStorage.setItem("huehive-session", JSON.stringify(sessionToken))
  }

  const login = async (username: string, password: string): Promise<boolean> => {
    try {
      let users = {}
      const usersData = localStorage.getItem("huehive-users")
      if (usersData) {
        users = JSON.parse(usersData)
      }

      const hashedPassword = await hashPassword(password)

      if (users[username] && users[username].password === hashedPassword) {
        const userData = {
          id: username,
          username,
          name: users[username].profile?.name || username,
          age: users[username].profile?.age,
          dateOfBirth: users[username].profile?.dateOfBirth,
          email: users[username].profile?.email,
          profileImage: users[username].profile?.profileImage,
        }
        createSession(userData)
        return true
      }
      return false
    } catch (error) {
      console.error("Login error:", error)
      return false
    }
  }

  const register = async (username: string, password: string): Promise<boolean> => {
    try {
      let users = {}
      const usersData = localStorage.getItem("huehive-users")
      if (usersData) {
        users = JSON.parse(usersData)
      }

      if (users[username]) {
        return false
      }

      const hashedPassword = await hashPassword(password)
      users[username] = {
        password: hashedPassword,
        profile: {
          name: username,
          age: undefined,
          dateOfBirth: "",
          email: "",
          profileImage: "",
        },
      }

      localStorage.setItem("huehive-users", JSON.stringify(users))

      const userData = {
        id: username,
        username,
        name: username,
      }
      createSession(userData)
      return true
    } catch (error) {
      console.error("Registration error:", error)
      return false
    }
  }

  const logout = () => {
    console.log("Logging out user")
    setUser(null)
    localStorage.removeItem("huehive-user")
    localStorage.removeItem("huehive-session")
  }

  const updateProfile = (updates: Partial<User>) => {
    if (!user) return

    const updatedUser = { ...user, ...updates }
    console.log("Updating profile for user:", user.username, updates)
    setUser(updatedUser)
    localStorage.setItem("huehive-user", JSON.stringify(updatedUser))

    // Update in users database
    let users = {}
    const usersData = localStorage.getItem("huehive-users")
    if (usersData) {
      users = JSON.parse(usersData)
    }

    if (users[user.username]) {
      users[user.username].profile = { ...users[user.username].profile, ...updates }
      localStorage.setItem("huehive-users", JSON.stringify(users))
    }
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout, updateProfile, isLoading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}

function generateSessionToken(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36)
}

async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder()
  const data = encoder.encode(password)
  const hash = await crypto.subtle.digest("SHA-256", data)
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
}
