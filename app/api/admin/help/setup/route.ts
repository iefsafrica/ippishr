import { NextResponse } from "next/server"
import { setupHelpDatabase } from "@/scripts/setup-help-db"

export async function POST() {
  try {
    const result = await setupHelpDatabase()

    if (result.success) {
      return NextResponse.json({ message: "Help database setup completed successfully" }, { status: 200 })
    } else {
      return NextResponse.json({ error: "Failed to set up help database", details: result.error }, { status: 500 })
    }
  } catch (error) {
    console.error("Error in help database setup API:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
