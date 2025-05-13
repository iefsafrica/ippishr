import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"
import { auth } from "@/lib/server-auth"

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

// Helper function to create the employees table if it doesn't exist
async function ensureEmployeesTable() {
  try {
    const sql = neon(process.env.DATABASE_URL!)
    const exists = await tableExists("employees")

    if (!exists) {
      await sql`
        CREATE TABLE employees (
          id SERIAL PRIMARY KEY,
          employee_id VARCHAR(20) NOT NULL UNIQUE,
          name VARCHAR(255) NOT NULL,
          email VARCHAR(255) UNIQUE NOT NULL,
          department VARCHAR(100) NOT NULL,
          position VARCHAR(100) NOT NULL,
          status VARCHAR(20) NOT NULL DEFAULT 'active',
          join_date DATE NOT NULL DEFAULT CURRENT_DATE,
          created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        );
      `
      console.log("Created employees table")
    }
    return true
  } catch (error) {
    console.error("Error ensuring employees table exists:", error)
    return false
  }
}

export async function GET(request: Request) {
  try {
    // Check authentication
    const session = await auth()
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Ensure the employees table exists
    const tableReady = await ensureEmployeesTable()
    if (!tableReady) {
      return NextResponse.json(
        {
          error: "Database not ready. Please try again later.",
        },
        { status: 500 },
      )
    }

    const { searchParams } = new URL(request.url)
    const search = searchParams.get("search") || ""
    const status = searchParams.get("status") || "all"
    const department = searchParams.get("department") || "all"
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "10")
    const offset = (page - 1) * limit

    const sql = neon(process.env.DATABASE_URL!)

    // Build the query with filters
    const whereConditions = []
    const params = []
    let paramIndex = 1

    // Base condition - exclude deleted employees
    whereConditions.push(`status != 'deleted'`)

    // Add search filter
    if (search) {
      whereConditions.push(
        `(name ILIKE $${paramIndex} OR email ILIKE $${paramIndex} OR employee_id ILIKE $${paramIndex})`,
      )
      params.push(`%${search}%`)
      paramIndex++
    }

    // Add status filter
    if (status !== "all") {
      whereConditions.push(`status = $${paramIndex}`)
      params.push(status)
      paramIndex++
    }

    // Add department filter
    if (department !== "all") {
      whereConditions.push(`department = $${paramIndex}`)
      params.push(department)
      paramIndex++
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(" AND ")}` : ""

    // Get employees with pagination
    const employeesQuery = `
      SELECT 
        id, 
        employee_id,
        name, 
        email, 
        department, 
        position, 
        status, 
        join_date
      FROM employees
      ${whereClause}
      ORDER BY join_date DESC
      LIMIT ${limit} OFFSET ${offset}
    `

    // Get total count for pagination
    const countQuery = `
      SELECT COUNT(*) as total
      FROM employees
      ${whereClause}
    `

    // Execute both queries in parallel
    let employeesResult, countResult
    try {
      ;[employeesResult, countResult] = await Promise.all([
        sql.query(employeesQuery, ...params),
        sql.query(countQuery, ...params),
      ])

      // Ensure we have valid results
      if (!employeesResult || !employeesResult.rows) {
        employeesResult = { rows: [] }
      }

      if (!countResult || !countResult.rows || !countResult.rows[0]) {
        countResult = { rows: [{ total: "0" }] }
      }
    } catch (error) {
      console.error("Error executing employees queries:", error)
      employeesResult = { rows: [] }
      countResult = { rows: [{ total: "0" }] }
    }

    const total = countResult.rows && countResult.rows[0] ? Number.parseInt(countResult.rows[0].total) : 0
    const totalPages = Math.ceil(total / limit)

    // Get all departments for filter options
    const departmentsResult = await sql`
      SELECT DISTINCT department FROM employees ORDER BY department
    `

    return NextResponse.json({
      success: true,
      data: {
        employees: employeesResult.rows,
        pagination: {
          page,
          limit,
          total,
          totalPages,
        },
        filters: {
          departments: departmentsResult.map((row) => row.department),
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
    // Check authentication
    const session = await auth()
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Ensure the employees table exists
    const tableReady = await ensureEmployeesTable()
    if (!tableReady) {
      return NextResponse.json(
        {
          error: "Database not ready. Please try again later.",
        },
        { status: 500 },
      )
    }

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
    const employeeId = `EMP${Math.floor(10000 + Math.random() * 90000)}`

    const sql = neon(process.env.DATABASE_URL!)

    // Insert new employee
    const result = await sql`
      INSERT INTO employees (
        employee_id, 
        name, 
        email, 
        department, 
        position, 
        status, 
        join_date
      )
      VALUES (
        ${employeeId}, 
        ${name}, 
        ${email}, 
        ${department}, 
        ${position}, 
        ${status}, 
        CURRENT_DATE
      )
      RETURNING id, employee_id, name, email, department, position, status, join_date
    `

    // Create registration_history table if it doesn't exist
    const historyTableExists = await tableExists("registration_history")
    if (!historyTableExists) {
      await sql`
        CREATE TABLE registration_history (
          id SERIAL PRIMARY KEY,
          registration_id VARCHAR(20) NOT NULL,
          action VARCHAR(50) NOT NULL,
          details TEXT,
          performed_by VARCHAR(100),
          performed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        );
      `
    }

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
        'added', 
        'Employee added manually', 
        ${session.user.email || "Admin"}
      )
    `

    return NextResponse.json({
      success: true,
      data: result[0],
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
