import { NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth-options"
import { approveRequest } from "@/lib/approval-workflow"

export async function POST(request: Request) {
  try {
    // Get the current session
    const session = await getServerSession(authOptions)

    if (!session || !session.user || !session.user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get the request data
    const data = await request.json()
    const { requestId, level, comment } = data

    if (!requestId || !level) {
      return NextResponse.json({ error: "Missing requestId or level" }, { status: 400 })
    }

    const userId = Number.parseInt(session.user.id as string)

    // Approve the request
    const result = await approveRequest(requestId, userId, level, comment)

    if (!result) {
      return NextResponse.json({ error: "Failed to approve request" }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error approving request:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
