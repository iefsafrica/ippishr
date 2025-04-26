import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

export const dynamic = "force-dynamic"

export async function POST() {
  try {
    const sql = neon(process.env.DATABASE_URL!)

    // Create the necessary tables if they don't exist
    await sql.unsafe(`
      -- Create registrations table if it doesn't exist
      CREATE TABLE IF NOT EXISTS registrations (
        id SERIAL PRIMARY KEY,
        registration_id VARCHAR(255) UNIQUE NOT NULL,
        status VARCHAR(50) NOT NULL DEFAULT 'pending_approval',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      -- Create personal_info table if it doesn't exist
      CREATE TABLE IF NOT EXISTS personal_info (
        id SERIAL PRIMARY KEY,
        registration_id VARCHAR(255) REFERENCES registrations(registration_id),
        first_name VARCHAR(255) NOT NULL,
        last_name VARCHAR(255) NOT NULL,
        email VARCHAR(255),
        phone VARCHAR(50),
        date_of_birth DATE,
        gender VARCHAR(20),
        address TEXT,
        state VARCHAR(100),
        lga VARCHAR(100),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      -- Create employment_info table if it doesn't exist
      CREATE TABLE IF NOT EXISTS employment_info (
        id SERIAL PRIMARY KEY,
        registration_id VARCHAR(255) REFERENCES registrations(registration_id),
        employee_id VARCHAR(255),
        department VARCHAR(255),
        position VARCHAR(255),
        hire_date DATE,
        salary DECIMAL(15, 2),
        supervisor VARCHAR(255),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `)

    return NextResponse.json({
      success: true,
      message: "Database tables created successfully",
    })
  } catch (error) {
    console.error("Error creating database tables:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to create database tables",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
