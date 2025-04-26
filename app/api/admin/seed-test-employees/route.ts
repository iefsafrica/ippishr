import { NextResponse } from "next/server"
import { sql } from "@neondatabase/serverless"

export async function POST() {
  try {
    // Generate random test data
    const departments = ["Finance", "HR", "IT", "Operations", "Legal", "Marketing"]
    const positions = {
      Finance: ["Accountant", "Financial Analyst", "Auditor", "Payroll Specialist"],
      HR: ["HR Manager", "Recruiter", "Benefits Coordinator", "Training Specialist"],
      IT: ["Software Developer", "System Administrator", "Network Engineer", "IT Support"],
      Operations: ["Operations Manager", "Project Coordinator", "Business Analyst", "Quality Assurance"],
      Legal: ["Legal Counsel", "Compliance Officer", "Contract Specialist", "Paralegal"],
      Marketing: ["Marketing Manager", "Content Specialist", "Digital Marketer", "Brand Strategist"],
    }
    const statuses = ["pending_approval", "document_verification", "data_incomplete"]
    const sources = ["form", "import", "test"]

    // Generate 20 test employees
    const testEmployees = []
    for (let i = 1; i <= 20; i++) {
      const department = departments[Math.floor(Math.random() * departments.length)]
      const position = positions[department][Math.floor(Math.random() * positions[department].length)]
      const status = statuses[Math.floor(Math.random() * statuses.length)]
      const source = sources[Math.floor(Math.random() * sources.length)]

      // Generate a random date within the last 30 days
      const date = new Date()
      date.setDate(date.getDate() - Math.floor(Math.random() * 30))

      // Generate missing fields for data_incomplete status
      const missingFields =
        status === "data_incomplete"
          ? JSON.stringify(["address", "phone_number", "date_of_birth"].slice(0, Math.floor(Math.random() * 3) + 1))
          : null

      testEmployees.push({
        name: `Test Employee ${i}`,
        email: `test.employee${i}@example.com`,
        department,
        position,
        status,
        source,
        submissionDate: date.toISOString(),
        missingFields,
      })
    }

    // Insert test employees into the database
    for (const employee of testEmployees) {
      await sql.query(
        `
        INSERT INTO pending_employees (
          name, 
          email, 
          department, 
          position, 
          status, 
          source, 
          submission_date,
          missing_fields
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        `,
        [
          employee.name,
          employee.email,
          employee.department,
          employee.position,
          employee.status,
          employee.source,
          employee.submissionDate,
          employee.missingFields,
        ],
      )
    }

    return NextResponse.json({
      success: true,
      message: "Test employees seeded successfully",
      count: testEmployees.length,
    })
  } catch (error) {
    console.error("Error seeding test employees:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to seed test employees",
      },
      { status: 500 },
    )
  }
}
