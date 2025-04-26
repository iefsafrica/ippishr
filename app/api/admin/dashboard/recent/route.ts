import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const type = searchParams.get("type") || "recent"
    const limit = Number.parseInt(searchParams.get("limit") || "5")

    const sql = neon(process.env.DATABASE_URL!)
    let query = ""

    if (type === "pending") {
      // Get recent pending employees
      query = `
        SELECT 
          r.registration_id as id,
          CONCAT(p.title, ' ', p.first_name, ' ', p.surname) as name,
          p.email,
          e.department,
          r.status,
          r.submitted_at as date
        FROM registrations r
        JOIN personal_info p ON r.registration_id = p.registration_id
        LEFT JOIN employment_info e ON r.registration_id = e.registration_id
        WHERE r.status = 'pending_approval'
        ORDER BY r.submitted_at DESC
        LIMIT $1
      `
    } else {
      // Get recent active employees
      query = `
        SELECT 
          employee_id as id,
          name,
          email,
          department,
          status,
          join_date as date
        FROM employees
        WHERE status = 'active'
        ORDER BY join_date DESC
        LIMIT $1
      `
    }

    const result = await sql.query(query, [limit])

    return NextResponse.json({
      success: true,
      data: result.rows,
    })
  } catch (error) {
    console.error("Error fetching recent employees:", error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to fetch recent employees",
      },
      { status: 500 },
    )
  }
}
