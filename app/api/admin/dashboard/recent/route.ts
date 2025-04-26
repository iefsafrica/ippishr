import { NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const type = searchParams.get("type") || "recent"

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
        LIMIT 5
      `
    } else {
      // Get recent active employees
      query = `
        SELECT 
          id,
          name,
          email,
          department,
          status,
          join_date as date
        FROM employees
        WHERE status = 'active'
        ORDER BY join_date DESC
        LIMIT 5
      `
    }

    const result = await db.execute(query)

    return NextResponse.json({
      success: true,
      data: result.rows,
    })
  } catch (error) {
    console.error("Recent employees error:", error)
    return NextResponse.json(
      {
        error: "Failed to fetch recent employees",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
