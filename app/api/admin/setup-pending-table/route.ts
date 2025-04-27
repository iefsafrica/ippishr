import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

// Helper function to check if a table exists
async function tableExists(tableName: string) {
  try {
    const sql = neon(process.env.DATABASE_URL!)
    const result = await sql`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public'
        AND table_name = ${tableName}
      );
    `
    return result[0].exists
  } catch (error) {
    console.error(`Error checking if table ${tableName} exists:`, error)
    return false
  }
}

export async function POST() {
  try {
    const sql = neon(process.env.DATABASE_URL!)

    // Check if the table already exists
    const exists = await tableExists("pending_employees")

    if (exists) {
      return NextResponse.json({
        success: true,
        message: "Table pending_employees already exists",
        created: false,
      })
    }

    // Create the table
    await sql`
      CREATE TABLE pending_employees (
        id SERIAL PRIMARY KEY,
        registration_id VARCHAR(20) NOT NULL,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        department VARCHAR(100) NOT NULL,
        position VARCHAR(100) NOT NULL,
        status VARCHAR(50) NOT NULL DEFAULT 'pending_approval',
        source VARCHAR(20) NOT NULL DEFAULT 'form',
        submission_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        missing_fields JSONB,
        metadata JSONB
      );
    `

    return NextResponse.json({
      success: true,
      message: "Successfully created pending_employees table",
      created: true,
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
