import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

export const dynamic = "force-dynamic"

// Add GET method handler for convenience
export async function GET() {
  return NextResponse.json({
    message: "This endpoint requires a POST request to set up the pending employees table",
    instructions: "Please make a POST request to this endpoint to create the pending_employees table",
  })
}

export async function POST() {
  try {
    const sql = neon(process.env.DATABASE_URL!)

    // Create the pending_employees table
    await sql`
      CREATE TABLE IF NOT EXISTS pending_employees (
        id SERIAL PRIMARY KEY,
        registration_id TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        department TEXT,
        position TEXT,
        status TEXT NOT NULL DEFAULT 'pending_approval',
        source TEXT NOT NULL DEFAULT 'import',
        submission_date TIMESTAMP NOT NULL DEFAULT NOW(),
        missing_fields JSONB,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `

    return NextResponse.json({
      success: true,
      message: "Pending employees table created successfully",
    })
  } catch (error) {
    console.error("Error creating pending employees table:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to create pending employees table",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
