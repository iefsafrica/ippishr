import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

// Make this route dynamic to avoid caching
export const dynamic = "force-dynamic"

export async function POST() {
  try {
    const sql = neon(process.env.DATABASE_URL!)

    // Check if the pending_employees table exists
    const tableCheckQuery = `
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'pending_employees'
      )
    `

    const tableExists = await sql`${tableCheckQuery}`

    if (!tableExists[0].exists) {
      return NextResponse.json({
        success: false,
        message: "The pending_employees table does not exist",
      })
    }

    // Clear the pending_employees table
    await sql`TRUNCATE TABLE pending_employees CASCADE`

    return NextResponse.json({
      success: true,
      message: "Successfully cleared all pending employees data",
    })
  } catch (error) {
    console.error("Error clearing pending employees data:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to clear pending employees data",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
