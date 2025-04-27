import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

export async function POST() {
  try {
    if (!process.env.DATABASE_URL) {
      return NextResponse.json(
        { success: false, error: "DATABASE_URL environment variable is not defined" },
        { status: 500 },
      )
    }

    const sql = neon(process.env.DATABASE_URL)

    // Check if table exists
    const tableExists = await sql`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public'
        AND table_name = 'pending_employees'
      );
    `

    if (tableExists[0].exists) {
      // Table exists, check if we need to add the new columns
      const surnameColumnExists = await sql`
        SELECT EXISTS (
          SELECT FROM information_schema.columns
          WHERE table_schema = 'public'
          AND table_name = 'pending_employees'
          AND column_name = 'surname'
        );
      `

      if (!surnameColumnExists[0].exists) {
        // Add the new columns
        await sql`
          ALTER TABLE pending_employees 
          ADD COLUMN surname TEXT,
          ADD COLUMN firstname TEXT
        `

        return NextResponse.json({
          success: true,
          message: "Table updated with surname and firstname columns",
        })
      }

      return NextResponse.json({
        success: true,
        message: "Table already has required columns",
      })
    }

    // Create the pending_employees table with separate surname and firstname columns
    await sql`
      CREATE TABLE IF NOT EXISTS pending_employees (
        id SERIAL PRIMARY KEY,
        registration_id TEXT UNIQUE DEFAULT gen_random_uuid()::text,
        surname TEXT,
        firstname TEXT,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        department TEXT,
        position TEXT,
        status TEXT NOT NULL DEFAULT 'pending_approval',
        source TEXT NOT NULL DEFAULT 'form',
        submission_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        missing_fields JSONB,
        metadata JSONB
      )
    `

    return NextResponse.json({
      success: true,
      message: "Pending employees table created successfully with surname and firstname columns",
    })
  } catch (error) {
    console.error("Error creating/updating pending_employees table:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to create/update pending_employees table",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
