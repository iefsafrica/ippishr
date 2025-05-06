import { NextResponse } from "next/server"
import { checkDatabaseConnection } from "@/lib/db-connection"

export async function GET() {
  try {
    const result = await checkDatabaseConnection()

    if (result.connected) {
      return NextResponse.json({ status: "ok", connected: true })
    } else {
      return NextResponse.json(
        { status: "error", connected: false, error: result.error || "Unknown database error" },
        { status: 500 },
      )
    }
  } catch (error) {
    console.error("Error checking database health:", error)
    return NextResponse.json(
      { status: "error", connected: false, error: error instanceof Error ? error.message : String(error) },
      { status: 500 },
    )
  }
}
