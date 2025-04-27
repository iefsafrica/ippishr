import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

export async function POST() {
  try {
    const sql = neon(process.env.DATABASE_URL!)

    // Create employees table if it doesn't exist
    await sql.query(`
      CREATE TABLE IF NOT EXISTS employees (
        id SERIAL PRIMARY KEY,
        first_name VARCHAR(100) NOT NULL,
        last_name VARCHAR(100) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        department VARCHAR(100),
        position VARCHAR(100),
        status VARCHAR(50) DEFAULT 'active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `)

    // Create pending_employees table if it doesn't exist
    await sql.query(`
      CREATE TABLE IF NOT EXISTS pending_employees (
        id SERIAL PRIMARY KEY,
        first_name VARCHAR(100) NOT NULL,
        last_name VARCHAR(100) NOT NULL,
        email VARCHAR(255) NOT NULL,
        department VARCHAR(100),
        position VARCHAR(100),
        status VARCHAR(50) DEFAULT 'pending_approval',
        source VARCHAR(50) DEFAULT 'form',
        metadata JSONB,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `)

    // Create document_uploads table if it doesn't exist
    await sql.query(`
      CREATE TABLE IF NOT EXISTS document_uploads (
        id SERIAL PRIMARY KEY,
        employee_id INTEGER,
        document_type VARCHAR(100) NOT NULL,
        file_path VARCHAR(255) NOT NULL,
        verification_status VARCHAR(50) DEFAULT 'pending',
        uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        verified_at TIMESTAMP,
        verified_by INTEGER
      )
    `)

    return NextResponse.json({
      success: true,
      message: "Dashboard tables created successfully",
    })
  } catch (error) {
    console.error("Error setting up dashboard tables:", error)
    return NextResponse.json(
      {
        success: false,
        message: "Failed to set up dashboard tables",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
