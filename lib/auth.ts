// Client-side authentication utilities
// Note: This file should NOT use next/headers or other server-only APIs

// Simple login function for client-side use
export async function login(username: string, password: string) {
  try {
    const response = await fetch("/api/admin/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ username, password }),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.message || "Login failed")
    }

    const data = await response.json()
    return data.success
  } catch (error) {
    console.error("Login error:", error)
    return false
  }
}

// Check if user is logged in (client-side)
export async function isLoggedIn() {
  try {
    const response = await fetch("/api/admin/auth/me")
    if (!response.ok) return false

    const data = await response.json()
    return !!data.user
  } catch (error) {
    return false
  }
}

// Get current user (client-side)
export async function getCurrentUser() {
  try {
    const response = await fetch("/api/admin/auth/me")
    if (!response.ok) return null

    const data = await response.json()
    return data.user
  } catch (error) {
    return null
  }
}

export const auth = {
  login,
  isLoggedIn,
  getCurrentUser,
}
