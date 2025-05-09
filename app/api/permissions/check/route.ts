import { NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth-options"
import { hasPermission } from "@/lib/permissions"

export async function GET(request: Request) {
  try {
    // Get the current session
    const session = await getServerSession(authOptions)

    if (!session || !session.user || !session.user.id) {
      return NextResponse.json({ hasPermission: false }, { status: 401 })
    }

    // Get the module and level from the query parameters
    const { searchParams } = new URL(request.url)
    const module = searchParams.get("module")
    const level = searchParams.get("level")

    if (!module || !level) {
      return NextResponse.json({ error: "Missing module or level parameter" }, { status: 400 })
    }

    const userId = Number.parseInt(session.user.id as string)

    // Check if the user has the required permission
    const result = await hasPermission(userId, module, level)

    return NextResponse.json({ hasPermission: result })
  } catch (error) {
    console.error("Error checking permission:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
