import { type NextRequest, NextResponse } from "next/server"
import { setupAwardsTable } from "@/scripts/setup-awards-table"

export async function POST(request: NextRequest) {
  try {
    await setupAwardsTable()
    return NextResponse.json({ success: true, message: "Awards table setup completed successfully" })
  } catch (error) {
    console.error("Error in POST /api/admin/setup-awards-table:", error)
    return NextResponse.json({ error: "Failed to set up awards table" }, { status: 500 })
  }
}
