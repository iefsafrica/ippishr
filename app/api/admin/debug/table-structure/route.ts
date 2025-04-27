import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

export const dynamic = "force-dynamic"

export async function GET() {
  try {
    if (!process.env.DATABASE_URL) {
      return NextResponse.json(
        {
          success: false,
          error: "DATABASE_URL environment variable is not defined",
        },
        { status: 500 },
      )
    }

    const sql = neon(process.env.DATABASE_URL)

    // Check if the table exists
    const tableExists = await sql`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public'
        AND table_name = 'pending_employees'
      );
    `

    if (!tableExists[0].exists) {
      return NextResponse.json({
        success: false,
        error: "The pending_employees table does not exist",
      })
    }

    // Get table structure
    const tableStructure = await sql`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_name = 'pending_employees'
      ORDER BY ordinal_position;
    `

    return NextResponse.json({
      success: true,
      tableStructure: tableStructure,
    })
  } catch (error) {
    console.error("Error checking table structure:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to check table structure",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
