import { type NextRequest, NextResponse } from "next/server"
import { setupAwardsTable } from "@/scripts/setup-awards-table"

export async function POST(request: NextRequest) {
  try {
    const result = await setupAwardsTable()

    if (result.success) {
      return NextResponse.json({ message: "Awards table setup completed successfully" })
    } else {
      return NextResponse.json({ error: "Failed to set up awards table", details: result.error }, { status: 500 })
    }
  } catch (error) {
    console.error("Error in POST /api/admin/setup-awards-table:", error)
    return NextResponse.json({ error: "Failed to set up awards table" }, { status: 500 })
  }
}
