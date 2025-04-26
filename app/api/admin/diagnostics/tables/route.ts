import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"
import { pool } from "@/lib/db-connection"

// Make this route dynamic to avoid caching
export const dynamic = "force-dynamic"

export async function GET() {
  try {
    // First try with the pool from db-connection
    let tables
    const tableStructures: Record<string, any> = {}
    let pendingCount = 0

    try {
      // Check if the tables exist using the pool
      const tablesResult = await pool.query(`
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public'
        ORDER BY table_name;
      `)

      tables = tablesResult.rows

      // Get structure of key tables if they exist
      const keyTables = ["registrations", "personal_info", "employment_info"]

      for (const table of keyTables) {
        if (tables.some((t) => t.table_name === table)) {
          const structureResult = await pool.query(
            `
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
          `,
            [table],
          )

          tableStructures[table] = structureResult.rows
        }
      }

      // Check if there are any pending employees in the database
      if (tables.some((t) => t.table_name === "registrations")) {
        const countResult = await pool.query(`
          SELECT COUNT(*) as count
          FROM registrations
          WHERE status = 'pending_approval'
        `)

        pendingCount = Number.parseInt(countResult.rows[0].count)
      }
    } catch (poolError) {
      console.error("Error using pool connection:", poolError)

      // Fallback to neon direct connection
      console.log("Falling back to neon direct connection")
      const sql = neon(process.env.DATABASE_URL!)

      // Check if the tables exist
      const tablesQuery = `
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public'
        ORDER BY table_name;
      `

      tables = await sql.unsafe(tablesQuery)

      // Get structure of key tables if they exist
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
      if (tables.some((t) => t.table_name === "registrations")) {
        const countQuery = `
          SELECT COUNT(*) as count
          FROM registrations
          WHERE status = 'pending_approval'
        `

        const countResult = await sql.unsafe(countQuery)
        pendingCount = Number.parseInt(countResult[0].count)
      }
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
