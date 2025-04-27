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

// Helper function to create the pending_employees table if it doesn't exist
async function ensurePendingEmployeesTable() {
  try {
    const sql = neon(process.env.DATABASE_URL!)
    const exists = await tableExists("pending_employees")

    if (!exists) {
      await sql`
        CREATE TABLE pending_employees (
          id SERIAL PRIMARY KEY,
          registration_id VARCHAR(20) NOT NULL UNIQUE,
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
      console.log("Created pending_employees table")
    }
    return true
  } catch (error) {
    console.error("Error ensuring pending_employees table exists:", error)
    return false
  }
}

export async function POST(request: Request) {
  try {
    // Ensure the pending_employees table exists
    const tableReady = await ensurePendingEmployeesTable()
    if (!tableReady) {
      return NextResponse.json(
        {
          error: "Failed to create pending_employees table.",
        },
        { status: 500 },
      )
    }

    const sql = neon(process.env.DATABASE_URL!)

    // Check if there are already records in the table
    const countResult = await sql`SELECT COUNT(*) as count FROM pending_employees`
    const count = Number.parseInt(countResult[0].count)

    if (count > 0) {
      return NextResponse.json({
        success: true,
        message: `Table already has ${count} records. No need to seed.`,
        count,
      })
    }

    // Sample data for seeding
    const sampleData = [
      {
        registration_id: `REG${Math.floor(10000 + Math.random() * 90000)}`,
        name: "John Doe",
        email: "john.doe@example.com",
        department: "Finance",
        position: "Accountant",
        status: "pending_approval",
        source: "form",
      },
      {
        registration_id: `REG${Math.floor(10000 + Math.random() * 90000)}`,
        name: "Jane Smith",
        email: "jane.smith@example.com",
        department: "HR",
        position: "HR Manager",
        status: "document_verification",
        source: "form",
      },
      {
        registration_id: `REG${Math.floor(10000 + Math.random() * 90000)}`,
        name: "Michael Johnson",
        email: "michael.johnson@example.com",
        department: "IT",
        position: "Systems Administrator",
        status: "pending_approval",
        source: "form",
      },
      {
        registration_id: `REG${Math.floor(10000 + Math.random() * 90000)}`,
        name: "Sarah Williams",
        email: "sarah.williams@example.com",
        department: "Operations",
        position: "Operations Manager",
        status: "data_incomplete",
        source: "form",
        missing_fields: { fields: ["identification", "address_proof"] },
      },
      {
        registration_id: `REG${Math.floor(10000 + Math.random() * 90000)}`,
        name: "Robert Brown",
        email: "robert.brown@example.com",
        department: "Legal",
        position: "Legal Advisor",
        status: "pending_approval",
        source: "form",
      },
    ]

    // Insert sample data
    for (const employee of sampleData) {
      await sql`
        INSERT INTO pending_employees (
          registration_id, 
          name, 
          email, 
          department, 
          position, 
          status, 
          source,
          missing_fields
        )
        VALUES (
          ${employee.registration_id}, 
          ${employee.name}, 
          ${employee.email}, 
          ${employee.department}, 
          ${employee.position}, 
          ${employee.status}, 
          ${employee.source},
          ${employee.missing_fields ? JSON.stringify(employee.missing_fields) : null}
        )
      `
    }

    return NextResponse.json({
      success: true,
      message: `Successfully seeded ${sampleData.length} pending employees.`,
      count: sampleData.length,
    })
  } catch (error) {
    console.error("Seed pending employees error:", error)
    return NextResponse.json(
      {
        error: "Failed to seed pending employees",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
