import { cookies } from "next/headers"
import { NextResponse } from "next/server"

// Server-side function to get the current session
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

// Server-side login function
export async function serverLogin(username: string, password: string) {
  // For demo purposes, we're using a simple check
  // In production, this should validate against a database
  if (username === "admin" && password === "admin123") {
    return {
      success: true,
      user: {
        id: "1",
        username: "admin",
        email: "admin@example.com",
        role: "admin",
      },
    }
  }

  return { success: false }
}

// Set authentication cookies
export function setAuthCookies(user: any) {
  // Create a token (in production, use a proper JWT)
  const token = Buffer.from(JSON.stringify(user)).toString("base64")

  // Set cookies
  cookies().set("ippis_token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 1 week
  })

  cookies().set("ippis_user", JSON.stringify(user), {
    httpOnly: false, // Allow JavaScript access for client-side
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 1 week
  })
}

// Clear authentication cookies
export function clearAuthCookies() {
  cookies().delete("ippis_token")
  cookies().delete("ippis_user")
}

// Server-side logout function
export async function serverLogout() {
  clearAuthCookies()
  return NextResponse.redirect(new URL("/admin/login", process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"))
}
