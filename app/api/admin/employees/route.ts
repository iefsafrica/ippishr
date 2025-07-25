import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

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
          id VARCHAR(20) PRIMARY KEY,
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
//

 // PATCH /api/employees/[id]/status
export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  try {
    const id = params.id;
    const { status } = await request.json();

    const sql = neon(process.env.DATABASE_URL!);
    await sql`
      UPDATE employees
      SET status = ${status}, updated_at = CURRENT_TIMESTAMP
      WHERE id = ${id}
    `;

    return NextResponse.json({ success: true, message: `Employee status updated to ${status}` });
  } catch (error) {
    console.error("Update status error:", error);
    return NextResponse.json({ error: "Failed to update status" }, { status: 500 });
  }
}

// DELETE /api/employees/[id]
export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const id = params.id;

    const sql = neon(process.env.DATABASE_URL!);
    // Soft delete: update status to 'deleted'
    await sql`
      UPDATE employees
      SET status = 'deleted', updated_at = CURRENT_TIMESTAMP
      WHERE id = ${id}
    `;

    return NextResponse.json({ success: true, message: "Employee deleted" });
  } catch (error) {
    console.error("Delete employee error:", error);
    return NextResponse.json({ error: "Failed to delete employee" }, { status: 500 });
  }
}

// GET /api/employees/[id]
// export async function GET(request: Request, { params }: { params: { id: string } }) {
//   try {
//     const id = params.id;

//     const sql = neon(process.env.DATABASE_URL!);
//     const employee = await sql`
//       SELECT id, name, email, department, position, status, join_date
//       FROM employees
//       WHERE id = ${id}
//     `;

//     if (!employee.length) {
//       return NextResponse.json({ error: "Employee not found" }, { status: 404 });
//     }

//     return NextResponse.json({ success: true, data: employee[0] });
//   } catch (error) {
//     console.error("Get employee error:", error);
//     return NextResponse.json({ error: "Failed to fetch employee" }, { status: 500 });
//   }
// }
//-----------------
export async function GET(request: Request) {
  try {
    const sql = neon(process.env.DATABASE_URL!)
    const { searchParams } = new URL(request.url)

    const search = searchParams.get("search") || ""
    const status = searchParams.get("status") || "all"
    const department = searchParams.get("department") || "all"
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "10")
    const offset = (page - 1) * limit

    const conditions: string[] = []
    const params: any[] = []
  
    conditions.push(`status != 'deleted'`)

    if (search) {
      conditions.push(`(name ILIKE $${params.length + 1} OR email ILIKE $${params.length + 1} OR id ILIKE $${params.length + 1})`)
      params.push(`%${search}%`)
    }


    if (status !== "all") {
      conditions.push(`status = $${params.length + 1}`)
      params.push(status)
    }

    if (department !== "all") {
      conditions.push(`department = $${params.length + 1}`)
      params.push(department)
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : ""

    // Get employees
    const employeesQuery = `
      SELECT id, name, email, department, position, status, join_date
      FROM employees
      ${whereClause}
      ORDER BY join_date DESC
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `
    params.push(limit, offset)
    const employeesResult = await sql.query(employeesQuery, params)

    // Count total
    const countQuery = `
      SELECT COUNT(*)::int AS total
      FROM employees
      ${whereClause}
    `
    const countParams = params.slice(0, -2) // exclude LIMIT & OFFSET
const countResult = await sql.query(countQuery, countParams)
const total = countResult[0]?.total || 0


    const totalPages = Math.ceil(total / limit)

   return NextResponse.json({
  success: true,
  data: {
    employees: employeesResult,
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
      { error: "Failed to fetch employees", details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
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
    const id = `EMP${Math.floor(10000 + Math.random() * 90000)}`

    const sql = neon(process.env.DATABASE_URL!)

    // Insert new employee
    const result = await sql`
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
        ${id}, 
        ${name}, 
        ${email}, 
        ${department}, 
        ${position}, 
        ${status}, 
        CURRENT_DATE
      )
      RETURNING id, name, email, department, position, status, join_date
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
        ${id}, 
        'added', 
        'Employee added manually', 
        'Admin'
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
