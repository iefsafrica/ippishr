import { type NextRequest, NextResponse } from "next/server"
import { setupDatabase } from "@/scripts/setup-database"

export async function POST(request: NextRequest) {
  try {
    const result = await setupDatabase()

    if (result.success) {
      return NextResponse.json({ message: "Database tables setup completed successfully" })
    } else {
      return NextResponse.json({ error: "Failed to set up database tables", details: result.error }, { status: 500 })
    }
  } catch (error) {
    console.error("Error in POST /api/admin/setup-database:", error)
    return NextResponse.json({ error: "Failed to set up database tables" }, { status: 500 })
  }
}
