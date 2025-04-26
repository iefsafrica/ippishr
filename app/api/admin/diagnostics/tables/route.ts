import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

// Make this route dynamic to avoid caching
export const dynamic = "force-dynamic"

export async function GET() {
  const sql = neon(process.env.DATABASE_URL!)

  try {
    // Check if the tables exist
    const tablesQuery = `
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name;
    `

    const tables = await sql.unsafe(tablesQuery)

    // Get structure of key tables if they exist
    const tableStructures: Record<string, any> = {}

    const keyTables = ["registrations", "personal_info", "employment_info"]

    for (const table of keyTables) {
      if (tables.some((t) => t.table_name === table)) {
        const structureQuery = `
          SELECT 
            column_name, 
            data_type,
            is_nullable,
            column_default
          FROM 
            information_schema.columns 
          WHERE 
            table_schema = 'public' AND 
            table_name = $1
          ORDER BY 
            ordinal_position;
        `

        const structure = await sql.unsafe(structureQuery, [table])
        tableStructures[table] = structure
      }
    }

    // Check if there are any pending employees in the database
    let pendingCount = 0
    if (tables.some((t) => t.table_name === "registrations")) {
      const countQuery = `
        SELECT COUNT(*) as count
        FROM registrations
        WHERE status = 'pending_approval'
      `
      const countResult = await sql.unsafe(countQuery)
      pendingCount = Number.parseInt(countResult[0].count)
    }

    return NextResponse.json({
      success: true,
      tables: tables.map((t) => t.table_name),
      tableStructures,
      pendingEmployeesCount: pendingCount,
      message: "Database tables retrieved successfully",
    })
  } catch (error) {
    console.error("Database diagnostics error:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to retrieve database tables",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
