import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

export async function GET() {
  try {
    const sql = neon(process.env.DATABASE_URL!)

    // Query to get all tables in the database
    const query = `
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name
    `

    const result = await sql.query(query)
    const tables = result.rows.map((row) => row.table_name)

    // Get column information for each table
    const tableDetails = {}

    for (const table of tables) {
      const columnsQuery = `
        SELECT column_name, data_type, is_nullable
        FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = $1
        ORDER BY ordinal_position
      `

      const columnsResult = await sql.query(columnsQuery, [table])
      tableDetails[table] = columnsResult.rows
    }

    return NextResponse.json({
      success: true,
      tables,
      details: tableDetails,
    })
  } catch (error) {
    console.error("Error fetching database tables:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch database tables",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
