import { type NextRequest, NextResponse } from "next/server"
import { serverLogout } from "@/lib/server-auth"

export async function POST(request: NextRequest) {
  try {
    return serverLogout()
  } catch (error) {
    console.error("Logout error:", error)
    return NextResponse.json({ success: false, message: "An error occurred during logout" }, { status: 500 })
  }
}
