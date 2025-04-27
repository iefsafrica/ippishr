import { NextResponse } from "next/server"
import { pool } from "@/lib/db-connection"

export async function POST(request: Request) {
  try {
    console.log("Seeding pending_employees table")

    // Check if the table exists
    const tableExistsResult = await pool.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public'
        AND table_name = 'pending_employees'
      );
    `)

    const tableExists = tableExistsResult.rows[0].exists

    if (!tableExists) {
      console.log("Table pending_employees does not exist")
      return NextResponse.json(
        {
          success: false,
          error: "Table pending_employees does not exist",
        },
        { status: 404 },
      )
    }

    // Get table columns to ensure we're inserting valid columns
    const columnsResult = await pool.query(`
      SELECT column_name
      FROM information_schema.columns 
      WHERE table_schema = 'public' 
      AND table_name = 'pending_employees';
    `)

    const columns = columnsResult.rows.map((row) => row.column_name)
    console.log("Table columns:", columns)

    // Check if required columns exist
    const hasFirstname = columns.includes("firstname")
    const hasSurname = columns.includes("surname")
    const hasEmail = columns.includes("email")
    const hasDepartment = columns.includes("department")
    const hasPosition = columns.includes("position")
    const hasStatus = columns.includes("status")

    // Build the insert query based on available columns
    const insertColumns = []
    const placeholders = []
    let paramIndex = 1

    if (hasFirstname) {
      insertColumns.push("firstname")
      placeholders.push(`$${paramIndex++}`)
    }

    if (hasSurname) {
      insertColumns.push("surname")
      placeholders.push(`$${paramIndex++}`)
    }

    if (hasEmail) {
      insertColumns.push("email")
      placeholders.push(`$${paramIndex++}`)
    }

    if (hasDepartment) {
      insertColumns.push("department")
      placeholders.push(`$${paramIndex++}`)
    }

    if (hasPosition) {
      insertColumns.push("position")
      placeholders.push(`$${paramIndex++}`)
    }

    if (hasStatus) {
      insertColumns.push("status")
      placeholders.push(`$${paramIndex++}`)
    }

    // Sample data
    const sampleData = [
      {
        firstname: "John",
        surname: "Doe",
        email: "john.doe@example.com",
        department: "IT",
        position: "Developer",
        status: "pending",
      },
      {
        firstname: "Jane",
        surname: "Smith",
        email: "jane.smith@example.com",
        department: "HR",
        position: "Manager",
        status: "approved",
      },
      {
        firstname: "Michael",
        surname: "Johnson",
        email: "michael.johnson@example.com",
        department: "Finance",
        position: "Accountant",
        status: "pending",
      },
      {
        firstname: "Sarah",
        surname: "Williams",
        email: "sarah.williams@example.com",
        department: "Marketing",
        position: "Specialist",
        status: "rejected",
      },
      {
        firstname: "Robert",
        surname: "Brown",
        email: "robert.brown@example.com",
        department: "Operations",
        position: "Director",
        status: "pending",
      },
    ]

    // Clear existing data
    await pool.query(`DELETE FROM pending_employees;`)

    // Insert sample data
    for (const data of sampleData) {
      const values = []

      if (hasFirstname) values.push(data.firstname)
      if (hasSurname) values.push(data.surname)
      if (hasEmail) values.push(data.email)
      if (hasDepartment) values.push(data.department)
      if (hasPosition) values.push(data.position)
      if (hasStatus) values.push(data.status)

      const query = `
        INSERT INTO pending_employees (${insertColumns.join(", ")})
        VALUES (${placeholders.join(", ")})
      `

      await pool.query(query, values)
    }

    console.log("Sample data inserted successfully")

    return NextResponse.json({
      success: true,
      message: "Sample data inserted successfully",
    })
  } catch (error) {
    console.error("Error seeding pending_employees table:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to seed pending_employees table",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
