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

export async function GET(request: Request) {
  try {
    const sql = neon(process.env.DATABASE_URL!)

    // Check if the pending_employees table exists
    const tableReady = await tableExists("pending_employees")
    if (!tableReady) {
      return NextResponse.json(
        {
          error: "The pending_employees table does not exist. Please set it up in the diagnostics page.",
        },
        { status: 404 },
      )
    }

    const { searchParams } = new URL(request.url)
    const search = searchParams.get("search") || ""
    const status = searchParams.get("status") || "all"
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "10")
    const offset = (page - 1) * limit

    // Build the query with filters
    const whereConditions = []
    const params = []
    let paramIndex = 1

    // Add search filter
    if (search) {
      whereConditions.push(
        `(name ILIKE $${paramIndex} OR email ILIKE $${paramIndex} OR registration_id ILIKE $${paramIndex})`,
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

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(" AND ")}` : ""

    // Get pending employees with pagination
    const pendingQuery = `
      SELECT 
        id, 
        registration_id as "registrationId", 
        name, 
        email, 
        department, 
        position, 
        status, 
        submission_date as "submissionDate",
        created_at as "createdAt",
        updated_at as "updatedAt"
      FROM pending_employees
      ${whereClause}
      ORDER BY submission_date DESC
      LIMIT ${limit} OFFSET ${offset}
    `

    // Get total count for pagination
    const countQuery = `
      SELECT COUNT(*) as total
      FROM pending_employees
      ${whereClause}
    `

    // Execute both queries in parallel
    const [pendingResult, countResult] = await Promise.all([
      sql.query(pendingQuery, ...params),
      sql.query(countQuery, ...params),
    ])

    const total = Number.parseInt(countResult.rows[0].total)
    const totalPages = Math.ceil(total / limit)

    return NextResponse.json({
      success: true,
      data: {
        pendingEmployees: pendingResult.rows,
        pagination: {
          page,
          limit,
          total,
          totalPages,
        },
      },
    })
  } catch (error) {
    console.error("Pending employees list error:", error)
    return NextResponse.json(
      {
        error: "Failed to fetch pending employees",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
