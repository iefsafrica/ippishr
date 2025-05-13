import { NextResponse } from "next/server"
import { auth } from "@/lib/server-auth"

export async function GET() {
  try {
    const session = await auth()

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    return NextResponse.json({ user: session.user })
  } catch (error) {
    console.error("Error in /api/admin/auth/me:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}
