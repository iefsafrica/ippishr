import { cookies } from "next/headers"
import { NextResponse } from "next/server"

export async function auth() {
  const token = cookies().get("ippis_token")?.value
  const user = cookies().get("ippis_user")?.value

  if (!token) {
    return null
  }

  try {
    const parsedUser = JSON.parse(user || "{}")

    return {
      user: {
        id: parsedUser.id,
        name: parsedUser.username,
        email: parsedUser.email,
        role: parsedUser.role,
      },
    }
  } catch (error) {
    console.error("Error parsing user from cookie:", error)
    return null
  }
}

export async function login(username, password) {
  // Simulate authentication
  await new Promise((resolve) => setTimeout(resolve, 1000))

  if (username === "admin" && password === "admin123") {
    return true
  } else {
    return false
  }
}

export async function logout() {
  cookies().delete("ippis_token")
  cookies().delete("ippis_user")
  return NextResponse.redirect(new URL("/auth/login", process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"))
}
