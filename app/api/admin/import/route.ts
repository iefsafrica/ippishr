import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

export const dynamic = "force-dynamic"

export async function POST(request: Request) {
  try {
    const data = await request.json()
    const { employees } = data

    if (!employees || !Array.isArray(employees) || employees.length === 0) {
      return NextResponse.json(
        { success: false, error: "No employees data provided or invalid format" },
        { status: 400 },
      )
    }

    const sql = neon(process.env.DATABASE_URL!)

    // Insert each employee into the database
    const results = []

    for (const employee of employees) {
      try {
        // Generate a unique registration ID
        const registrationId = `REG-${Date.now()}-${Math.floor(Math.random() * 10000)}`

        // Insert into registrations table
        await sql.unsafe(`INSERT INTO registrations (registration_id, status) VALUES ($1, $2)`, [
          registrationId,
          "pending_approval",
        ])

        // Insert into personal_info table
        await sql.unsafe(
          `INSERT INTO personal_info (
            registration_id, first_name, last_name, email, phone, 
            date_of_birth, gender, address, state, lga
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
          [
            registrationId,
            employee.firstName || employee.first_name || "",
            employee.lastName || employee.last_name || "",
            employee.email || "",
            employee.phone || "",
            employee.dateOfBirth || employee.date_of_birth || null,
            employee.gender || "",
            employee.address || "",
            employee.state || "",
            employee.lga || "",
          ],
        )

        // Insert into employment_info table
        await sql.unsafe(
          `INSERT INTO employment_info (
            registration_id, employee_id, department, position, 
            hire_date, salary, supervisor
          ) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [
            registrationId,
            employee.employeeId || employee.employee_id || "",
            employee.department || "",
            employee.position || "",
            employee.hireDate || employee.hire_date || null,
            employee.salary || 0,
            employee.supervisor || "",
          ],
        )

        results.push({
          success: true,
          employee: {
            ...employee,
            registrationId,
          },
        })
      } catch (employeeError) {
        console.error("Error importing employee:", employeeError)
        results.push({
          success: false,
          employee,
          error: employeeError instanceof Error ? employeeError.message : String(employeeError),
        })
      }
    }

    const successCount = results.filter((r) => r.success).length

    return NextResponse.json({
      success: true,
      message: `Successfully imported ${successCount} out of ${employees.length} employees`,
      results,
    })
  } catch (error) {
    console.error("Import error:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to import employees",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
