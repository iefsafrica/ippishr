import { NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth-options"
import { getUserPermissions } from "@/lib/permissions"

export async function GET(request: Request) {
  try {
    // Get the current session
    const session = await getServerSession(authOptions)

    if (!session || !session.user || !session.user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const userId = Number.parseInt(session.user.id as string)

    // Get all permissions for the user
    const permissions = await getUserPermissions(userId)

    return NextResponse.json({ permissions })
  } catch (error) {
    console.error("Error getting user permissions:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
