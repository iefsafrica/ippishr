import { type NextRequest, NextResponse } from "next/server"
import { sql } from "@neondatabase/serverless"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const search = searchParams.get("search") || ""
    const date = searchParams.get("date") || "all"
    const department = searchParams.get("department") || "all"
    const source = searchParams.get("source") || "all"
    const status = searchParams.get("status") || "all"
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "10")
    const offset = (page - 1) * limit

    // Build the query conditions
    const conditions = []
    const params: any[] = []
    let paramIndex = 1

    if (search) {
      conditions.push(
        `(name ILIKE $${paramIndex} OR email ILIKE $${paramIndex} OR department ILIKE $${paramIndex} OR position ILIKE $${paramIndex})`,
      )
      params.push(`%${search}%`)
      paramIndex++
    }

    if (date !== "all") {
      const now = new Date()
      let dateFilter: Date

      switch (date) {
        case "today":
          dateFilter = new Date(now.setHours(0, 0, 0, 0))
          break
        case "week":
          const day = now.getDay()
          const diff = now.getDate() - day + (day === 0 ? -6 : 1) // Adjust when day is Sunday
          dateFilter = new Date(now.setDate(diff))
          dateFilter.setHours(0, 0, 0, 0)
          break
        case "month":
          dateFilter = new Date(now.getFullYear(), now.getMonth(), 1)
          break
        default:
          dateFilter = new Date(0) // Default to epoch
      }

      conditions.push(`submission_date >= $${paramIndex}`)
      params.push(dateFilter.toISOString())
      paramIndex++
    }

    if (department !== "all") {
      conditions.push(`department = $${paramIndex}`)
      params.push(department)
      paramIndex++
    }

    if (source !== "all") {
      conditions.push(`source = $${paramIndex}`)
      params.push(source)
      paramIndex++
    }

    if (status !== "all") {
      conditions.push(`status = $${paramIndex}`)
      params.push(status)
      paramIndex++
    }

    // Add any additional search parameters from advanced search
    for (const [key, value] of searchParams.entries()) {
      if (!["search", "date", "department", "source", "status", "page", "limit"].includes(key) && value) {
        conditions.push(`${key} ILIKE $${paramIndex}`)
        params.push(`%${value}%`)
        paramIndex++
      }
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : ""

    // Count total records for pagination
    const countQuery = `
      SELECT COUNT(*) as total
      FROM pending_employees
      ${whereClause}
    `

    const countResult = await sql.query(countQuery, params)
    const total = Number.parseInt(countResult.rows[0].total)
    const totalPages = Math.ceil(total / limit)

    // Query for the pending employees
    const query = `
      SELECT 
        id, 
        name, 
        email, 
        department, 
        position, 
        status, 
        source, 
        submission_date as "submissionDate",
        missing_fields as "missingFields"
      FROM pending_employees
      ${whereClause}
      ORDER BY submission_date DESC
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `

    const result = await sql.query(query, [...params, limit, offset])

    // Format the response
    const pendingEmployees = result.rows.map((row) => {
      return {
        ...row,
        submissionDate: row.submissionDate.toISOString(),
        missingFields: row.missingFields ? row.missingFields : [],
      }
    })

    return NextResponse.json({
      success: true,
      data: {
        pendingEmployees,
        pagination: {
          total,
          totalPages,
          currentPage: page,
          limit,
        },
      },
    })
  } catch (error) {
    console.error("Error fetching pending employees:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch pending employees",
      },
      { status: 500 },
    )
  }
}
