import { NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth-options"
import { rejectRequest } from "@/lib/approval-workflow"

export async function POST(request: Request) {
  try {
    // Get the current session
    const session = await getServerSession(authOptions)

    if (!session || !session.user || !session.user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get the request data
    const data = await request.json()
    const { requestId, reason } = data

    if (!requestId || !reason) {
      return NextResponse.json({ error: "Missing requestId or reason" }, { status: 400 })
    }

    const userId = Number.parseInt(session.user.id as string)

    // Reject the request
    const result = await rejectRequest(requestId, userId, reason)

    if (!result) {
      return NextResponse.json({ error: "Failed to reject request" }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error rejecting request:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
