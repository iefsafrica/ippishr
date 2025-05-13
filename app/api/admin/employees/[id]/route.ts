import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"
import { auth } from "@/lib/server-auth"

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    // Check authentication
    const session = await auth()
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const id = params.id
    const sql = neon(process.env.DATABASE_URL!)

    // Get employee details
    const result = await sql`
      SELECT * FROM employees WHERE employee_id = ${id} OR id::text = ${id}
    `

    if (result.length === 0) {
      return NextResponse.json(
        {
          error: "Employee not found",
        },
        { status: 404 },
      )
    }

    // Get employee documents if they exist
    let documents = []
    try {
      documents = await sql`
        SELECT * FROM employee_documents WHERE employee_id = ${result[0].employee_id}
      `
    } catch (error) {
      console.log("Employee documents table may not exist yet")
    }

    // Get employee education if it exists
    let education = []
    try {
      education = await sql`
        SELECT * FROM employee_education WHERE employee_id = ${result[0].employee_id}
      `
    } catch (error) {
      console.log("Employee education table may not exist yet")
    }

    // Get employee work history if it exists
    let workHistory = []
    try {
      workHistory = await sql`
        SELECT * FROM employee_work_history WHERE employee_id = ${result[0].employee_id}
      `
    } catch (error) {
      console.log("Employee work history table may not exist yet")
    }

    return NextResponse.json({
      success: true,
      data: {
        ...result[0],
        documents,
        education,
        workHistory,
      },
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
    // Check authentication
    const session = await auth()
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const id = params.id
    const data = await request.json()
    const sql = neon(process.env.DATABASE_URL!)

    // Check if employee exists
    const checkResult = await sql`
      SELECT employee_id FROM employees WHERE employee_id = ${id} OR id::text = ${id}
    `

    if (checkResult.length === 0) {
      return NextResponse.json(
        {
          error: "Employee not found",
        },
        { status: 404 },
      )
    }

    const employeeId = checkResult[0].employee_id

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
        WHERE employee_id = ${employeeId}
        RETURNING id, employee_id, name, email, department, position, status, join_date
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
          ${employeeId}, 
          'status_updated', 
          ${`Employee status updated to ${status}`}, 
          ${session.user.email || "Admin"}
        )
      `

      return NextResponse.json({
        success: true,
        data: result[0],
      })
    }
    // Full update
    else {
      const {
        name,
        email,
        department,
        position,
        status,
        phone_number,
        address,
        date_of_birth,
        gender,
        marital_status,
      } = data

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
          phone_number = ${phone_number || null},
          address = ${address || null},
          date_of_birth = ${date_of_birth || null},
          gender = ${gender || null},
          marital_status = ${marital_status || null},
          updated_at = CURRENT_TIMESTAMP
        WHERE employee_id = ${employeeId}
        RETURNING id, employee_id, name, email, department, position, status, join_date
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
          ${employeeId}, 
          'updated', 
          'Employee information updated', 
          ${session.user.email || "Admin"}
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
    // Check authentication
    const session = await auth()
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const id = params.id
    const sql = neon(process.env.DATABASE_URL!)

    // Check if employee exists
    const checkResult = await sql`
      SELECT employee_id FROM employees WHERE employee_id = ${id} OR id::text = ${id}
    `

    if (checkResult.length === 0) {
      return NextResponse.json(
        {
          error: "Employee not found",
        },
        { status: 404 },
      )
    }

    const employeeId = checkResult[0].employee_id

    // Soft delete employee (mark as deleted)
    await sql`
      UPDATE employees
      SET status = 'deleted', updated_at = CURRENT_TIMESTAMP
      WHERE employee_id = ${employeeId}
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
        ${employeeId}, 
        'deleted', 
        'Employee deleted', 
        ${session.user.email || "Admin"}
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
