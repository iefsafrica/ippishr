import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

export const dynamic = "force-dynamic"

// Generate a random registration ID
function generateRegistrationId() {
  const prefix = "REG"
  const timestamp = Date.now().toString().slice(-6)
  const random = Math.floor(Math.random() * 10000)
    .toString()
    .padStart(4, "0")
  return `${prefix}-${timestamp}-${random}`
}

// Sample data for seeding
const sampleEmployees = [
  {
    name: "John Doe",
    email: "john.doe@example.com",
    department: "Finance",
    position: "Financial Analyst",
    status: "pending",
    source: "online",
  },
  {
    name: "Jane Smith",
    email: "jane.smith@example.com",
    department: "Human Resources",
    position: "HR Manager",
    status: "approved",
    source: "online",
  },
  {
    name: "Michael Johnson",
    email: "michael.johnson@example.com",
    department: "Information Technology",
    position: "Software Developer",
    status: "pending",
    source: "import",
  },
  {
    name: "Emily Williams",
    email: "emily.williams@example.com",
    department: "Marketing",
    position: "Marketing Specialist",
    status: "rejected",
    source: "online",
  },
  {
    name: "Robert Brown",
    email: "robert.brown@example.com",
    department: "Operations",
    position: "Operations Manager",
    status: "pending",
    source: "import",
  },
  {
    name: "Sarah Davis",
    email: "sarah.davis@example.com",
    department: "Sales",
    position: "Sales Representative",
    status: "pending",
    source: "online",
  },
  {
    name: "David Miller",
    email: "david.miller@example.com",
    department: "Research and Development",
    position: "Research Scientist",
    status: "approved",
    source: "import",
  },
  {
    name: "Jennifer Wilson",
    email: "jennifer.wilson@example.com",
    department: "Customer Service",
    position: "Customer Support Specialist",
    status: "pending",
    source: "online",
  },
  {
    name: "James Taylor",
    email: "james.taylor@example.com",
    department: "Legal",
    position: "Legal Counsel",
    status: "pending",
    source: "import",
  },
  {
    name: "Lisa Anderson",
    email: "lisa.anderson@example.com",
    department: "Administration",
    position: "Administrative Assistant",
    status: "rejected",
    source: "online",
  },
  {
    name: "Thomas Jackson",
    email: "thomas.jackson@example.com",
    department: "Finance",
    position: "Accountant",
    status: "online",
  },
  {
    name: "Mary White",
    email: "mary.white@example.com",
    department: "Human Resources",
    position: "Recruiter",
    status: "approved",
    source: "import",
  },
]

export async function POST(request: Request) {
  console.log("POST /api/admin/seed-pending-employees - Starting seeding")

  try {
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
          error: "Table pending_employees does not exist. Please create it first.",
        },
        { status: 404 },
      )
    }

    // Check if table already has data
    const existingCount = await sql`SELECT COUNT(*) FROM pending_employees`

    if (existingCount[0].count > 0) {
      console.log(`Table already has ${existingCount[0].count} records`)

      // Ask if we should clear existing data
      const { searchParams } = new URL(request.url)
      const clearExisting = searchParams.get("clear") === "true"

      if (clearExisting) {
        await sql`TRUNCATE TABLE pending_employees RESTART IDENTITY`
        console.log("Cleared existing data from pending_employees table")
      } else {
        return NextResponse.json({
          success: true,
          message: `Table already has ${existingCount[0].count} records. Use ?clear=true to clear existing data.`,
          existingCount: existingCount[0].count,
        })
      }
    }

    // Insert sample data
    for (const employee of sampleEmployees) {
      const registrationId = generateRegistrationId()
      const submissionDate = new Date(Date.now() - Math.floor(Math.random() * 30 * 24 * 60 * 60 * 1000)) // Random date within last 30 days

      await sql`
        INSERT INTO pending_employees (
          registration_id, name, email, department, position, status, source, submission_date
        ) VALUES (
          ${registrationId}, 
          ${employee.name}, 
          ${employee.email}, 
          ${employee.department}, 
          ${employee.position}, 
          ${employee.status}, 
          ${employee.source}, 
          ${submissionDate}
        )
      `
    }

    console.log(`Successfully seeded ${sampleEmployees.length} pending employees`)

    return NextResponse.json({
      success: true,
      message: `Successfully seeded ${sampleEmployees.length} pending employees`,
      count: sampleEmployees.length,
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
