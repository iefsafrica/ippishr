import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

export const dynamic = "force-dynamic"

export async function GET(request: Request) {
  console.log("GET /api/admin/debug/pending - Starting diagnostics")

  const diagnostics: any = {
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || "unknown",
    databaseUrl: process.env.DATABASE_URL ? "Defined" : "Not defined",
    checks: {},
  }

  try {
    // Check if DATABASE_URL is defined
    if (!process.env.DATABASE_URL) {
      diagnostics.checks.databaseUrlDefined = false
      diagnostics.error = "DATABASE_URL environment variable is not defined"

      return NextResponse.json({
        success: false,
        diagnostics,
        error: "DATABASE_URL environment variable is not defined",
      })
    }

    diagnostics.checks.databaseUrlDefined = true

    // Initialize database connection
    const sql = neon(process.env.DATABASE_URL)

    // Test connection with a simple query
    try {
      const connectionTest = await sql`SELECT 1 as connection_test`
      diagnostics.checks.connectionTest = connectionTest[0].connection_test === 1
    } catch (connError) {
      diagnostics.checks.connectionTest = false
      diagnostics.connectionError = connError instanceof Error ? connError.message : String(connError)

      return NextResponse.json({
        success: false,
        diagnostics,
        error: "Failed to connect to database",
      })
    }

    // Check if the pending_employees table exists
    try {
      const tableExists = await sql`
        SELECT EXISTS (
          SELECT FROM information_schema.tables 
          WHERE table_schema = 'public'
          AND table_name = 'pending_employees'
        );
      `
      diagnostics.checks.tableExists = tableExists[0].exists

      if (!tableExists[0].exists) {
        diagnostics.tableStatus = "Table does not exist"
      } else {
        // Get table structure
        const tableStructure = await sql`
          SELECT column_name, data_type 
          FROM information_schema.columns 
          WHERE table_name = 'pending_employees'
        `
        diagnostics.tableStructure = tableStructure

        // Get record count
        const recordCount = await sql`SELECT COUNT(*) FROM pending_employees`
        diagnostics.recordCount = recordCount[0].count
      }
    } catch (tableError) {
      diagnostics.checks.tableExists = false
      diagnostics.tableError = tableError instanceof Error ? tableError.message : String(tableError)
    }

    return NextResponse.json({
      success: true,
      diagnostics,
    })
  } catch (error) {
    console.error("Diagnostics error:", error)
    diagnostics.error = error instanceof Error ? error.message : String(error)

    return NextResponse.json({
      success: false,
      diagnostics,
      error: "Failed to run diagnostics",
      details: error instanceof Error ? error.message : String(error),
    })
  }
}
