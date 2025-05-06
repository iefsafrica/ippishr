"use server"

import { sql } from "@/lib/db-connection"
import { tableExists } from "@/lib/db-utils"

export async function setupTerminationsTable() {
  try {
    // Check if the table already exists
    const exists = await tableExists("terminations")

    if (exists) {
      return { success: true, message: "Terminations table already exists" }
    }

    // Create the terminations table
    await sql`
      CREATE TABLE IF NOT EXISTS terminations (
        id SERIAL PRIMARY KEY,
        employee_id VARCHAR(255) NOT NULL,
        company VARCHAR(255) NOT NULL,
        notice_date DATE NOT NULL,
        termination_date DATE NOT NULL,
        reason TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `

    // Create indexes for better performance
    await sql`
      CREATE INDEX IF NOT EXISTS idx_terminations_employee_id ON terminations(employee_id)
    `

    await sql`
      CREATE INDEX IF NOT EXISTS idx_terminations_company ON terminations(company)
    `

    return { success: true, message: "Terminations table created successfully" }
  } catch (error) {
    console.error("Error setting up terminations table:", error)
    return {
      success: false,
      message: "Failed to create terminations table",
      error: error instanceof Error ? error.message : String(error),
    }
  }
}
