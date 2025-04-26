import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const id = params.id
    const sql = neon(process.env.DATABASE_URL!)

    // Get employee details
    const result = await sql`
      SELECT * FROM employees WHERE id = ${id}
    `

    if (result.length === 0) {
      return NextResponse.json(
        {
          error: "Employee not found",
        },
        { status: 404 },
      )
    }

    return NextResponse.json({
      success: true,
      data: result[0],
    })
  } catch (error) {
    console.error("Get employee error:", error)
    return NextResponse.json(
      {
        error: "Failed to fetch employee details",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const id = params.id
    const data = await request.json()
    const sql = neon(process.env.DATABASE_URL!)

    // Check if employee exists
    const checkResult = await sql`
      SELECT id FROM employees WHERE id = ${id}
    `

    if (checkResult.length === 0) {
      return NextResponse.json(
        {
          error: "Employee not found",
        },
        { status: 404 },
      )
    }

    // If we're just updating the status
    if (Object.keys(data).length === 1 && data.status) {
      const { status } = data

      // Validate status
      if (!["active", "inactive", "pending"].includes(status)) {
        return NextResponse.json(
          {
            error: "Invalid status value",
          },
          { status: 400 },
        )
      }

      // Update employee status
      const result = await sql`
        UPDATE employees
        SET 
          status = ${status},
          updated_at = CURRENT_TIMESTAMP
        WHERE id = ${id}
        RETURNING id, name, email, department, position, status, join_date
      `

      // Add to history
      await sql`
        INSERT INTO registration_history (
          registration_id, 
          action, 
          details, 
          performed_by
        )
        VALUES (
          ${id}, 
          'status_updated', 
          ${`Employee status updated to ${status}`}, 
          'Admin'
        )
      `

      return NextResponse.json({
        success: true,
        data: result[0],
      })
    }
    // Full update
    else {
      const { name, email, department, position, status } = data

      // Validate required fields
      if (!name || !email || !department || !position || !status) {
        return NextResponse.json(
          {
            error: "Missing required fields",
          },
          { status: 400 },
        )
      }

      // Update employee
      const result = await sql`
        UPDATE employees
        SET 
          name = ${name},
          email = ${email},
          department = ${department},
          position = ${position},
          status = ${status},
          updated_at = CURRENT_TIMESTAMP
        WHERE id = ${id}
        RETURNING id, name, email, department, position, status, join_date
      `

      // Add to history
      await sql`
        INSERT INTO registration_history (
          registration_id, 
          action, 
          details, 
          performed_by
        )
        VALUES (
          ${id}, 
          'updated', 
          'Employee information updated', 
          'Admin'
        )
      `

      return NextResponse.json({
        success: true,
        data: result[0],
      })
    }
  } catch (error) {
    console.error("Update employee error:", error)
    return NextResponse.json(
      {
        error: "Failed to update employee",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const id = params.id
    const sql = neon(process.env.DATABASE_URL!)

    // Check if employee exists
    const checkResult = await sql`
      SELECT id FROM employees WHERE id = ${id}
    `

    if (checkResult.length === 0) {
      return NextResponse.json(
        {
          error: "Employee not found",
        },
        { status: 404 },
      )
    }

    // Soft delete employee (mark as deleted)
    await sql`
      UPDATE employees
      SET status = 'deleted', updated_at = CURRENT_TIMESTAMP
      WHERE id = ${id}
    `

    // Add to history
    await sql`
      INSERT INTO registration_history (
        registration_id, 
        action, 
        details, 
        performed_by
      )
      VALUES (
        ${id}, 
        'deleted', 
        'Employee deleted', 
        'Admin'
      )
    `

    return NextResponse.json({
      success: true,
      message: "Employee deleted successfully",
    })
  } catch (error) {
    console.error("Delete employee error:", error)
    return NextResponse.json(
      {
        error: "Failed to delete employee",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
