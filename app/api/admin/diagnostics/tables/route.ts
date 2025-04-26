import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

export const dynamic = "force-dynamic"

export async function GET() {
  try {
    const sql = neon(process.env.DATABASE_URL!)

    // Get all tables
    const tablesResult = await sql`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name;
    `

    const tables = tablesResult.map((row: any) => row.table_name)

    // Get table structures for key tables
    const tableStructures: Record<string, any> = {}

    // Check if pending_employees table exists
    if (tables.includes("pending_employees")) {
      const pendingEmployeesStructure = await sql`
        SELECT column_name, data_type, is_nullable, column_default
        FROM information_schema.columns
        WHERE table_name = 'pending_employees'
        ORDER BY ordinal_position;
      `
      tableStructures["pending_employees"] = pendingEmployeesStructure
    }

    // Check if registrations table exists
    if (tables.includes("registrations")) {
      const registrationsStructure = await sql`
        SELECT column_name, data_type, is_nullable, column_default
        FROM information_schema.columns
        WHERE table_name = 'registrations'
        ORDER BY ordinal_position;
      `
      tableStructures["registrations"] = registrationsStructure
    }

    // Check if personal_info table exists
    if (tables.includes("personal_info")) {
      const personalInfoStructure = await sql`
        SELECT column_name, data_type, is_nullable, column_default
        FROM information_schema.columns
        WHERE table_name = 'personal_info'
        ORDER BY ordinal_position;
      `
      tableStructures["personal_info"] = personalInfoStructure
    }

    // Check if employment_info table exists
    if (tables.includes("employment_info")) {
      const employmentInfoStructure = await sql`
        SELECT column_name, data_type, is_nullable, column_default
        FROM information_schema.columns
        WHERE table_name = 'employment_info'
        ORDER BY ordinal_position;
      `
      tableStructures["employment_info"] = employmentInfoStructure
    }

    // Count pending employees
    let pendingEmployeesCount = 0

    if (tables.includes("pending_employees")) {
      const countResult = await sql`SELECT COUNT(*) FROM pending_employees`
      pendingEmployeesCount = Number.parseInt(countResult[0].count)
    }

    return NextResponse.json({
      success: true,
      tables,
      tableStructures,
      pendingEmployeesCount,
    })
  } catch (error) {
    console.error("Error fetching database tables:", error)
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
