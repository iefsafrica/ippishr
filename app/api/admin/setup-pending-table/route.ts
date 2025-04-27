import { NextResponse } from "next/server"
import { getSqlClient } from "@/lib/db-connection"

export async function POST() {
  try {
    const sql = getSqlClient()

    // Check if table exists first
    const tableExists = await sql`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public'
        AND table_name = 'pending_employees'
      );
    `

    if (tableExists[0].exists) {
      return NextResponse.json({
        success: true,
        message: "Table already exists",
        alreadyExists: true,
      })
    }

    // Create the pending_employees table
    await sql`
      CREATE TABLE pending_employees (
        id SERIAL PRIMARY KEY,
        registration_id TEXT NOT NULL UNIQUE,
        surname TEXT NOT NULL,
        firstname TEXT NOT NULL,
        email TEXT NOT NULL,
        department TEXT,
        position TEXT,
        status TEXT NOT NULL DEFAULT 'pending_approval',
        source TEXT NOT NULL DEFAULT 'form',
        submission_date TIMESTAMP NOT NULL DEFAULT NOW(),
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
        missing_fields JSONB,
        metadata JSONB
      );
    `

    return NextResponse.json({
      success: true,
      message: "Pending employees table created successfully",
    })
  } catch (error) {
    console.error("Error creating pending_employees table:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to create pending_employees table",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
