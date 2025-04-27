import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

export async function POST(request: Request) {
  try {
    // Check if DATABASE_URL is defined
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

    // Create the pending_employees table
    await sql`
      CREATE TABLE IF NOT EXISTS pending_employees (
        id SERIAL PRIMARY KEY,
        registration_id TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        department TEXT NOT NULL,
        position TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending_approval',
        source TEXT NOT NULL DEFAULT 'form',
        submission_date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
        created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
        missing_fields JSONB,
        metadata JSONB
      )
    `

    return NextResponse.json({
      success: true,
      message: "Pending employees table created successfully",
    })
  } catch (error) {
    console.error("Failed to create pending employees table:", error)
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
