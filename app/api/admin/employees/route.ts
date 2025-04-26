import { NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const search = searchParams.get("search") || ""
    const status = searchParams.get("status") || "all"
    const department = searchParams.get("department") || "all"
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "10")
    const offset = (page - 1) * limit

    // Build the query with filters
    let query = `
      SELECT 
        id, 
        name, 
        email, 
        department, 
        position, 
        status, 
        join_date
      FROM employees
      WHERE status != 'deleted'
    `

    // Add search filter
    if (search) {
      query += ` AND (
        name ILIKE '%${search}%' OR 
        email ILIKE '%${search}%' OR 
        id ILIKE '%${search}%'
      )`
    }

    // Add status filter
    if (status !== "all") {
      query += ` AND status = '${status}'`
    }

    // Add department filter
    if (department !== "all") {
      query += ` AND department = '${department}'`
    }

    // Add order by and pagination
    query += ` ORDER BY join_date DESC LIMIT ${limit} OFFSET ${offset}`

    // Get total count for pagination
    let countQuery = `
      SELECT COUNT(*) as total
      FROM employees
      WHERE status != 'deleted'
    `

    // Add search filter to count query
    if (search) {
      countQuery += ` AND (
        name ILIKE '%${search}%' OR 
        email ILIKE '%${search}%' OR 
        id ILIKE '%${search}%'
      )`
    }

    // Add status filter to count query
    if (status !== "all") {
      countQuery += ` AND status = '${status}'`
    }

    // Add department filter to count query
    if (department !== "all") {
      countQuery += ` AND department = '${department}'`
    }

    const [result, countResult] = await Promise.all([db.execute(query), db.execute(countQuery)])

    const total = Number.parseInt(countResult.rows[0].total)
    const totalPages = Math.ceil(total / limit)

    return NextResponse.json({
      success: true,
      data: {
        employees: result.rows,
        pagination: {
          page,
          limit,
          total,
          totalPages,
        },
      },
    })
  } catch (error) {
    console.error("Employees list error:", error)
    return NextResponse.json(
      {
        error: "Failed to fetch employees",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}

export async function POST(request: Request) {
  try {
    const data = await request.json()
    const { name, email, department, position, status = "active" } = data

    // Validate required fields
    if (!name || !email || !department || !position) {
      return NextResponse.json(
        {
          error: "Missing required fields",
        },
        { status: 400 },
      )
    }

    // Generate employee ID
    const id = `EMP${Math.floor(10000 + Math.random() * 90000)}`

    // Insert new employee
    await db.execute(`
      INSERT INTO employees (
        id, 
        name, 
        email, 
        department, 
        position, 
        status, 
        join_date
      )
      VALUES (
        '${id}', 
        '${name}', 
        '${email}', 
        '${department}', 
        '${position}', 
        '${status}', 
        CURRENT_DATE
      )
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
        'added', 
        'Employee added manually', 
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
        join_date: new Date().toISOString().split("T")[0],
      },
    })
  } catch (error) {
    console.error("Add employee error:", error)
    return NextResponse.json(
      {
        error: "Failed to add employee",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
