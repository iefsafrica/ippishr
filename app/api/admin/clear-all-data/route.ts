import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

// Make this route dynamic to avoid caching
export const dynamic = "force-dynamic"

export async function POST() {
  try {
    const sql = neon(process.env.DATABASE_URL!)

    // Check which tables exist before attempting to clear them
    const tablesQuery = `
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
    `

    const tables = await sql.query(tablesQuery)
    const tableNames = tables.rows.map((row) => row.table_name)

    // List of tables to clear
    const tablesToClear = [
      "employees",
      "pending_employees",
      "registrations",
      "personal_info",
      "employment_info",
      "document_uploads",
      "registration_history",
    ]

    // Clear only tables that exist
    const existingTables = tablesToClear.filter((table) => tableNames.includes(table))

    if (existingTables.length === 0) {
      return NextResponse.json({
        success: false,
        message: "No relevant tables found in the database",
      })
    }

    // Begin transaction
    await sql.query("BEGIN")

    try {
      // Clear each table
      for (const table of existingTables) {
        await sql.query(`TRUNCATE TABLE ${table} CASCADE`)
      }

      // Commit transaction
      await sql.query("COMMIT")

      return NextResponse.json({
        success: true,
        message: `Successfully cleared data from ${existingTables.length} tables: ${existingTables.join(", ")}`,
        clearedTables: existingTables,
      })
    } catch (error) {
      // Rollback on error
      await sql.query("ROLLBACK")
      throw error
    }
  } catch (error) {
    console.error("Error clearing data:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to clear data",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
