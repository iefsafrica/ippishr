import { NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth-options"
import { getApprovalRequestsForApprover } from "@/lib/approval-workflow"

export async function GET(request: Request) {
  try {
    // Get the current session
    const session = await getServerSession(authOptions)

    if (!session || !session.user || !session.user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get the module from the query parameters
    const { searchParams } = new URL(request.url)
    const module = searchParams.get("module")

    const userId = Number.parseInt(session.user.id as string)

    // Get all pending approval requests for this user
    const requests = await getApprovalRequestsForApprover(userId, module || undefined)

    return NextResponse.json({ requests })
  } catch (error) {
    console.error("Error getting pending approvals:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
