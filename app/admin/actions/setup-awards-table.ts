"use server"

import { neon } from "@neondatabase/serverless"

export async function setupAwardsTable() {
  try {
    // Create SQL client
    const sql = neon(process.env.DATABASE_URL!)

    // Check if table exists
    const tableExists = await sql`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public'
        AND table_name = 'awards'
      );
    `

    if (tableExists[0].exists) {
      return { success: true, message: "Awards table already exists" }
    }

    // Create awards table
    await sql`
      CREATE TABLE IF NOT EXISTS awards (
        id SERIAL PRIMARY KEY,
        award_id VARCHAR(50) UNIQUE,
        award_name VARCHAR(255) NOT NULL,
        employee_id INTEGER NOT NULL,
        employee_name VARCHAR(255) NOT NULL,
        company VARCHAR(255),
        department VARCHAR(255),
        award_date DATE NOT NULL,
        gift TEXT,
        cash_price DECIMAL(10, 2),
        description TEXT,
        created_by VARCHAR(100),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `

    return { success: true, message: "Awards table created successfully" }
  } catch (error) {
    console.error("Error setting up awards table:", error)
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to setup awards table",
    }
  }
}
