import { NextResponse } from "next/server"
import { getApprovalStatus } from "@/lib/approval-workflow"

export async function GET(request: Request) {
  try {
    // Get the module and recordId from the query parameters
    const { searchParams } = new URL(request.url)
    const module = searchParams.get("module")
    const recordId = searchParams.get("recordId")

    if (!module || !recordId) {
      return NextResponse.json({ error: "Missing module or recordId parameter" }, { status: 400 })
    }

    // Get the approval status
    const status = await getApprovalStatus(module, recordId)

    return NextResponse.json({ status })
  } catch (error) {
    console.error("Error getting approval status:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
