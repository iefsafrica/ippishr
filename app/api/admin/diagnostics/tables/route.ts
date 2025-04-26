import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

export const dynamic = "force-dynamic"

export async function GET() {
  try {
    const sql = neon(process.env.DATABASE_URL!)

    // Get all tables in the database
    const tablesResult = await sql`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name;
    `

    const tables = tablesResult.map((row) => row.table_name)

    // Get table structures for key tables
    const tableStructures: Record<string, any> = {}

    // Check if pending_employees table exists and get its structure
    if (tables.includes("pending_employees")) {
      const pendingEmployeesStructure = await sql`
        SELECT column_name, data_type, is_nullable, column_default
        FROM information_schema.columns
        WHERE table_name = 'pending_employees'
        ORDER BY ordinal_position;
      `
      tableStructures["pending_employees"] = pendingEmployeesStructure

      // Count pending employees
      const pendingCountResult = await sql`SELECT COUNT(*) FROM pending_employees;`
      const pendingEmployeesCount = Number.parseInt(pendingCountResult[0]?.count || "0")

      return NextResponse.json({
        success: true,
        tables,
        tableStructures,
        pendingEmployeesCount,
      })
    }

    return NextResponse.json({
      success: true,
      tables,
      tableStructures,
      pendingEmployeesCount: 0,
    })
  } catch (error) {
    console.error("Error fetching database tables:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch database tables",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
