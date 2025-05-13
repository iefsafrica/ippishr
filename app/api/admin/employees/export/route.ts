import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"
import { auth } from "@/lib/auth"

export async function GET(request: Request) {
  try {
    // Check authentication
    const session = await auth()
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const format = searchParams.get("format") || "csv"
    const search = searchParams.get("search") || ""
    const status = searchParams.get("status") || "all"
    const department = searchParams.get("department") || "all"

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

    // Get all employees matching the filters
    const query = `
      SELECT 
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
    `

    const employees = await sql.query(query, ...params)

    if (format === "csv") {
      // Generate CSV
      const headers = ["Employee ID", "Name", "Email", "Department", "Position", "Status", "Join Date"]
      const rows = employees.rows.map((emp: any) => [
        emp.employee_id,
        emp.name,
        emp.email,
        emp.department,
        emp.position,
        emp.status,
        new Date(emp.join_date).toLocaleDateString(),
      ])

      const csvContent = [
        headers.join(","),
        ...rows.map((row: any) => row.map((cell: any) => `"${String(cell).replace(/"/g, '""')}"`).join(",")),
      ].join("\n")

      return new Response(csvContent, {
        headers: {
          "Content-Type": "text/csv",
          "Content-Disposition": `attachment; filename="employees-list.csv"`,
        },
      })
    } else if (format === "pdf") {
      // For PDF, we'll return a simple JSON that the frontend can use to generate a PDF
      // In a real implementation, you would use a PDF generation library on the server
      return NextResponse.json({
        success: true,
        data: employees.rows,
        format: "pdf",
      })
    } else {
      return NextResponse.json(
        {
          error: "Unsupported export format",
        },
        { status: 400 },
      )
    }
  } catch (error) {
    console.error("Export employees error:", error)
    return NextResponse.json(
      {
        error: "Failed to export employees data",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
