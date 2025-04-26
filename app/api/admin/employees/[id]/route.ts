import { NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const id = params.id

    // Get employee details
    const result = await db.execute(`
      SELECT * FROM employees WHERE id = '${id}'
    `)

    if (result.rows.length === 0) {
      return NextResponse.json(
        {
          error: "Employee not found",
        },
        { status: 404 },
      )
    }

    return NextResponse.json({
      success: true,
      data: result.rows[0],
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

    // Check if employee exists
    const checkResult = await db.execute(`
      SELECT id FROM employees WHERE id = '${id}'
    `)

    if (checkResult.rows.length === 0) {
      return NextResponse.json(
        {
          error: "Employee not found",
        },
        { status: 404 },
      )
    }

    // Update employee
    await db.execute(`
      UPDATE employees
      SET 
        name = '${name}',
        email = '${email}',
        department = '${department}',
        position = '${position}',
        status = '${status}'
      WHERE id = '${id}'
    `)

    // Add to history
    await db.execute(`
      INSERT INTO registration_history (
        registration_id, 
        action, 
        details, 
        performed_by
      )
      VALUES (
        '${id}', 
        'updated', 
        'Employee information updated', 
        'Admin'
      )
    `)

    return NextResponse.json({
      success: true,
      data: {
        id,
        name,
        email,
        department,
        position,
        status,
      },
    })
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

    // Check if employee exists
    const checkResult = await db.execute(`
      SELECT id FROM employees WHERE id = '${id}'
    `)

    if (checkResult.rows.length === 0) {
      return NextResponse.json(
        {
          error: "Employee not found",
        },
        { status: 404 },
      )
    }

    // Soft delete employee (mark as deleted)
    await db.execute(`
      UPDATE employees
      SET status = 'deleted'
      WHERE id = '${id}'
    `)

    // Add to history
    await db.execute(`
      INSERT INTO registration_history (
        registration_id, 
        action, 
        details, 
        performed_by
      )
      VALUES (
        '${id}', 
        'deleted', 
        'Employee deleted', 
        'Admin'
      )
    `)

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
