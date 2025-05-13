export async function login(username, password) {
  // Simulate authentication
  await new Promise((resolve) => setTimeout(resolve, 1000))

  if (username === "admin" && password === "admin123") {
    return true
  } else {
    return false
  }
}

// Add the missing auth export
export async function auth() {
  // This is a simplified version that can be used on the client side
  // For server-side auth with cookies, you would need to use a different approach
  try {
    // Check if we're in a browser environment
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("ippis_token")
      const userStr = localStorage.getItem("ippis_user")

      if (!token) {
        return null
      }

      const user = userStr ? JSON.parse(userStr) : null

      return {
        user: user
          ? {
              id: user.id,
              name: user.username,
              email: user.email,
              role: user.role,
            }
          : null,
      }
    }

    // Return null for server-side rendering
    return null
  } catch (error) {
    console.error("Error in auth function:", error)
    return null
  }
}
