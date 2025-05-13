import { type NextRequest, NextResponse } from "next/server"
import { serverLogin, setAuthCookies } from "@/lib/server-auth"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { username, password } = body

    if (!username || !password) {
      return NextResponse.json({ success: false, message: "Username and password are required" }, { status: 400 })
    }

    const result = await serverLogin(username, password)

    if (result.success) {
      // Set authentication cookies
      setAuthCookies(result.user)

      return NextResponse.json({ success: true })
    } else {
      return NextResponse.json({ success: false, message: "Invalid username or password" }, { status: 401 })
    }
  } catch (error) {
    console.error("Login error:", error)
    return NextResponse.json({ success: false, message: "An error occurred during login" }, { status: 500 })
  }
}
