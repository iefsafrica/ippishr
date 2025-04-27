import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

export const dynamic = "force-dynamic"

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

    // Check if the table exists
    const exists = await tableExists("pending_employees")
    if (!exists) {
      return NextResponse.json(
        {
          success: false,
          error: "Table pending_employees does not exist. Please create it first.",
        },
        { status: 404 },
      )
    }

    // Generate test data
    const testData = [
      {
        registration_id: `REG-${Math.floor(Math.random() * 10000)}`,
        name: "John Doe",
        email: "john.doe@example.com",
        department: "Human Resources",
        position: "HR Manager",
        status: "pending_approval",
        source: "form",
      },
      {
        registration_id: `REG-${Math.floor(Math.random() * 10000)}`,
        name: "Jane Smith",
        email: "jane.smith@example.com",
        department: "Finance",
        position: "Accountant",
        status: "document_verification",
        source: "import",
      },
      {
        registration_id: `REG-${Math.floor(Math.random() * 10000)}`,
        name: "Michael Johnson",
        email: "michael.johnson@example.com",
        department: "IT",
        position: "System Administrator",
        status: "data_incomplete",
        source: "form",
      },
      {
        registration_id: `REG-${Math.floor(Math.random() * 10000)}`,
        name: "Sarah Williams",
        email: "sarah.williams@example.com",
        department: "Marketing",
        position: "Marketing Specialist",
        status: "pending_approval",
        source: "import",
      },
      {
        registration_id: `REG-${Math.floor(Math.random() * 10000)}`,
        name: "Robert Brown",
        email: "robert.brown@example.com",
        department: "Operations",
        position: "Operations Manager",
        status: "pending_approval",
        source: "form",
      },
    ]

    // Insert test data
    for (const employee of testData) {
      await sql`
        INSERT INTO pending_employees (
          registration_id, name, email, department, position, status, source, submission_date
        ) VALUES (
          ${employee.registration_id},
          ${employee.name},
          ${employee.email},
          ${employee.department},
          ${employee.position},
          ${employee.status},
          ${employee.source},
          NOW() - (random() * interval '10 days')
        )
      `
    }

    return NextResponse.json({
      success: true,
      message: `Successfully seeded ${testData.length} pending employees`,
    })
  } catch (error) {
    console.error("Error seeding pending employees:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to seed pending employees",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
