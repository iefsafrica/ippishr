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

    if (!tableExists[0].exists) {
      return NextResponse.json(
        {
          success: false,
          message: "Table pending_employees does not exist",
        },
        { status: 404 },
      )
    }

    // Create a new table with the desired column order
    await sql`
      CREATE TABLE pending_employees_new (
        id integer NOT NULL DEFAULT nextval('pending_employees_id_seq'::regclass),
        registration_id text NOT NULL,
        surname text NOT NULL,
        firstname text NOT NULL,
        email text NOT NULL,
        department text,
        position text,
        status text NOT NULL DEFAULT 'pending_approval'::text,
        source text NOT NULL DEFAULT 'form'::text,
        submission_date timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
        missing_fields jsonb,
        created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
        updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
        metadata jsonb,
        PRIMARY KEY (id),
        CONSTRAINT pending_employees_registration_id_key UNIQUE (registration_id)
      )
    `

    // Copy data from the old table to the new one
    await sql`
      INSERT INTO pending_employees_new (
        id, registration_id, surname, firstname, email, department, position, 
        status, source, submission_date, missing_fields, created_at, updated_at, metadata
      )
      SELECT 
        id, registration_id, surname, firstname, email, department, position, 
        status, source, submission_date, missing_fields, created_at, updated_at, metadata
      FROM pending_employees
    `

    // Drop the old table
    await sql`DROP TABLE pending_employees`

    // Rename the new table to the original name
    await sql`ALTER TABLE pending_employees_new RENAME TO pending_employees`

    // Reset the sequence
    await sql`
      SELECT setval('pending_employees_id_seq', (SELECT MAX(id) FROM pending_employees), true)
    `

    return NextResponse.json({
      success: true,
      message: "Successfully re-arranged columns in pending_employees table",
    })
  } catch (error) {
    console.error("Error re-arranging columns:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to re-arrange columns",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
