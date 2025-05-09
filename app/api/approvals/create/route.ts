import { NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth-options"
import { createApprovalRequest } from "@/lib/approval-workflow"

export async function POST(request: Request) {
  try {
    // Get the current session
    const session = await getServerSession(authOptions)

    if (!session || !session.user || !session.user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get the request data
    const data = await request.json()
    const { module, recordId } = data

    if (!module || !recordId) {
      return NextResponse.json({ error: "Missing module or recordId" }, { status: 400 })
    }

    const userId = Number.parseInt(session.user.id as string)

    // Create the approval request
    const result = await createApprovalRequest(module, recordId, userId)

    if (!result) {
      return NextResponse.json({ message: "Approval not required for this module" })
    }

    return NextResponse.json({ success: true, request: result })
  } catch (error) {
    console.error("Error creating approval request:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
