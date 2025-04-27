import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

export async function POST(request: Request) {
  try {
    // Check if DATABASE_URL is defined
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

    // Generate sample data
    const sampleData = []
    const statuses = ["pending_approval", "document_verification", "data_incomplete"]
    const departments = ["HR", "Finance", "IT", "Operations", "Marketing", "Sales"]
    const positions = ["Manager", "Assistant", "Coordinator", "Specialist", "Director", "Officer"]

    // Generate 20 sample records
    for (let i = 0; i < 20; i++) {
      const status = statuses[Math.floor(Math.random() * statuses.length)]
      const department = departments[Math.floor(Math.random() * departments.length)]
      const position = positions[Math.floor(Math.random() * positions.length)]

      const registrationId = `IPPIS-${Date.now().toString().slice(-6)}-${Math.floor(Math.random() * 10000)
        .toString()
        .padStart(4, "0")}`

      sampleData.push({
        registrationId,
        name: `Test Employee ${i + 1}`,
        email: `employee${i + 1}@example.com`,
        department,
        position,
        status,
      })
    }

    // Insert sample data into the pending_employees table
    for (const data of sampleData) {
      await sql`
        INSERT INTO pending_employees (
          registration_id, name, email, department, position, status
        ) VALUES (
          ${data.registrationId}, ${data.name}, ${data.email}, ${data.department}, ${data.position}, ${data.status}
        )
        ON CONFLICT (registration_id) DO NOTHING
      `
    }

    return NextResponse.json({
      success: true,
      message: "Seeded pending employees table with sample data",
      count: sampleData.length,
    })
  } catch (error) {
    console.error("Failed to seed pending employees table:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to seed pending employees table",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
