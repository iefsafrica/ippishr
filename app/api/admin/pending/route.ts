import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

// Make this route dynamic to avoid caching
export const dynamic = "force-dynamic"

export async function GET(request: Request) {
  const sql = neon(process.env.DATABASE_URL!)

  try {
    const { searchParams } = new URL(request.url)
    const search = searchParams.get("search") || ""
    const date = searchParams.get("date") || "all"
    const department = searchParams.get("department") || "all"
    const source = searchParams.get("source") || "all"
    const status = searchParams.get("status") || "all"
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "10")
    const offset = (page - 1) * limit

    // Build the query with filters
    const queryParams: any[] = []
    const whereConditions: string[] = []

    // Add search filter
    if (search) {
      whereConditions.push(`(
        name ILIKE $${queryParams.length + 1} OR 
        email ILIKE $${queryParams.length + 1} OR 
        registration_id ILIKE $${queryParams.length + 1}
      )`)
      queryParams.push(`%${search}%`)
    }

    // Add date filter
    if (date !== "all") {
      if (date === "today") {
        whereConditions.push(`DATE(submission_date) = CURRENT_DATE`)
      } else if (date === "week") {
        whereConditions.push(`submission_date >= CURRENT_DATE - INTERVAL '7 days'`)
      } else if (date === "month") {
        whereConditions.push(`submission_date >= CURRENT_DATE - INTERVAL '30 days'`)
      }
    }

    // Add department filter
    if (department !== "all") {
      whereConditions.push(`department = $${queryParams.length + 1}`)
      queryParams.push(department)
    }

    // Add source filter
    if (source !== "all") {
      whereConditions.push(`source = $${queryParams.length + 1}`)
      queryParams.push(source)
    }

    // Add status filter
    if (status !== "all") {
      whereConditions.push(`status = $${queryParams.length + 1}`)
      queryParams.push(status)
    }

    // Combine where conditions
    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(" AND ")}` : ""

    // Get total count for pagination
    const countQuery = `
      SELECT COUNT(*) as total
      FROM pending_employees
      ${whereClause}
    `

    const countResult = await sql.unsafe(countQuery, ...queryParams)
    const total = Number.parseInt(countResult[0].total)
    const totalPages = Math.ceil(total / limit)

    // Main query with pagination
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
      LIMIT ${limit} OFFSET ${offset}
    `

    const result = await sql.unsafe(query, ...queryParams)

    // Format dates and handle missing fields
    const pendingEmployees = result.map((employee) => ({
      ...employee,
      submissionDate: employee.submissionDate
        ? new Date(employee.submissionDate).toISOString()
        : new Date().toISOString(),
      missingFields: employee.missingFields || [],
    }))

    console.log("API Response:", {
      success: true,
      data: {
        pendingEmployees,
        pagination: {
          page,
          limit,
          total,
          totalPages,
        },
      },
    })

    return NextResponse.json({
      success: true,
      data: {
        pendingEmployees,
        pagination: {
          page,
          limit,
          total,
          totalPages,
        },
      },
    })
  } catch (error) {
    console.error("Pending employees error:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch pending employees",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
