"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { apiGet } from "./api-client"

// Define the User type
export interface User {
  id: string
  name: string
  email: string
  role: string
  username?: string
}

// Define the AuthContextType
interface AuthContextType {
  user: User | null
  loading: boolean
  error: string | null
  login: (username: string, password: string) => Promise<boolean>
  logout: () => void
  updateUser: (userData: Partial<User>) => void
}

// Create the context with a default value
const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  error: null,
  login: async () => false,
  logout: () => {},
  updateUser: () => {},
})

// Custom hook to use the auth context
export const useAuth = () => useContext(AuthContext)

// Provider component
export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  // Function to check if the user is authenticated
  const checkAuth = async () => {
    try {
      setLoading(true)
      const response = await apiGet<{ user: User }>("/admin/auth/me")
      setUser(response.user)
      setError(null)
    } catch (err) {
      console.error("Auth check error:", err)
      setUser(null)
      // Don't set error here to avoid showing error on initial load
    } finally {
      setLoading(false)
    }
  }

  // Check authentication status on component mount
  useEffect(() => {
    checkAuth()
  }, [])

  // Login function
  const login = async (username: string, password: string): Promise<boolean> => {
    try {
      setLoading(true)
      const response = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Login failed")
      }

      // Set the token in a cookie
      document.cookie = `ippis_token=${data.token}; path=/; max-age=${60 * 60 * 8}` // 8 hours

      // Set the user data
      setUser({
        id: data.user.id,
        name: data.user.username,
        email: data.user.email,
        role: data.user.role,
      })

      setError(null)
      return true
    } catch (err: any) {
      setError(err.message || "Login failed")
      return false
    } finally {
      setLoading(false)
    }
  }

  // Logout function
  const logout = async () => {
    try {
      await fetch("/api/admin/auth/logout", {
        method: "POST",
      })
    } catch (err) {
      console.error("Logout error:", err)
    } finally {
      // Clear the token cookie
      document.cookie = "ippis_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT"
      setUser(null)
      router.push("/auth/login")
    }
  }

  // Update user data
  const updateUser = (userData: Partial<User>) => {
    if (user) {
      setUser({ ...user, ...userData })
    }
  }

  return (
    <AuthContext.Provider value={{ user, loading, error, login, logout, updateUser }}>{children}</AuthContext.Provider>
  )
}
