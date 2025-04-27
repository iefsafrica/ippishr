import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

export const dynamic = "force-dynamic"

export async function POST(request: Request) {
  console.log("POST /api/admin/setup-pending-table - Starting setup")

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

    // Check if table already exists
    const tableExists = await sql`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public'
        AND table_name = 'pending_employees'
      );
    `

    if (tableExists[0].exists) {
      console.log("Table pending_employees already exists")
      return NextResponse.json({
        success: true,
        message: "Table pending_employees already exists",
      })
    }

    // Create the pending_employees table
    await sql`
      CREATE TABLE pending_employees (
        id SERIAL PRIMARY KEY,
        registration_id VARCHAR(50) UNIQUE NOT NULL,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        department VARCHAR(100),
        position VARCHAR(100),
        status VARCHAR(50) DEFAULT 'pending',
        source VARCHAR(50) DEFAULT 'online',
        submission_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        missing_fields JSONB,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `

    console.log("Successfully created pending_employees table")

    return NextResponse.json({
      success: true,
      message: "Successfully created pending_employees table",
    })
  } catch (error) {
    console.error("Error setting up pending_employees table:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to set up pending_employees table",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
