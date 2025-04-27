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

    const tables = await sql`${tablesQuery}`
    const tableNames = tables.map((row) => row.table_name)

    console.log("Found tables:", tableNames)

    // List of tables to clear - be comprehensive to ensure all data is removed
    const tablesToClear = [
      "employees",
      "pending_employees",
      "documents",
      "activities",
      "settings",
      "backups",
      "registrations",
      "personal_info",
      "employment_info",
      "document_uploads",
      "registration_history",
      "notifications",
      "password_resets",
      "help_articles",
      "help_categories",
    ]

    // Clear only tables that exist
    const existingTables = tablesToClear.filter((table) => tableNames.includes(table))

    if (existingTables.length === 0) {
      return NextResponse.json({
        success: false,
        message: "No relevant tables found in the database",
      })
    }

    console.log("Tables to clear:", existingTables)

    // Begin transaction
    await sql`BEGIN`

    try {
      // Clear each table
      for (const table of existingTables) {
        console.log(`Truncating table: ${table}`)
        await sql`TRUNCATE TABLE ${sql(table)} CASCADE`
      }

      // Commit transaction
      await sql`COMMIT`

      return NextResponse.json({
        success: true,
        message: `Successfully cleared data from ${existingTables.length} tables: ${existingTables.join(", ")}`,
        clearedTables: existingTables,
      })
    } catch (error) {
      // Rollback on error
      await sql`ROLLBACK`
      console.error("Error during table truncation:", error)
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
