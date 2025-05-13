import { type NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/server-auth"

export async function GET(request: NextRequest) {
  try {
    const session = await auth()

    if (!session) {
      return NextResponse.json({ success: false, message: "Not authenticated" }, { status: 401 })
    }

    return NextResponse.json({ success: true, user: session.user })
  } catch (error) {
    console.error("Auth check error:", error)
    return NextResponse.json({ success: false, message: "An error occurred checking authentication" }, { status: 500 })
  }
}
