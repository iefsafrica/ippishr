import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

// Make this route dynamic to avoid caching
export const dynamic = "force-dynamic"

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

// Update the GET handler to return records in descending order by created_at

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "10")
    const search = searchParams.get("search") || ""
    const status = searchParams.get("status") || ""

    const offset = (page - 1) * limit

    const sql = neon(process.env.DATABASE_URL!)

    // Build the query with filters
    let query = `
      SELECT * FROM pending_employees 
      WHERE 1=1
    `

    const params: any[] = []

    if (search) {
      query += ` AND (
        surname ILIKE $${params.length + 1} OR 
        firstname ILIKE $${params.length + 1} OR 
        email ILIKE $${params.length + 1} OR
        department ILIKE $${params.length + 1}
      )`
      params.push(`%${search}%`)
    }

    if (status) {
      query += ` AND status = $${params.length + 1}`
      params.push(status)
    }

    // Add ORDER BY to sort in descending order by created_at
    query += ` ORDER BY created_at DESC`

    // Add pagination
    query += ` LIMIT $${params.length + 1} OFFSET $${params.length + 2}`
    params.push(limit, offset)

    // Execute the query
    const result = await sql.query(query, params)

    // Get total count for pagination
    let countQuery = `
      SELECT COUNT(*) as total FROM pending_employees 
      WHERE 1=1
    `

    const countParams: any[] = []

    if (search) {
      countQuery += ` AND (
        surname ILIKE $${countParams.length + 1} OR 
        firstname ILIKE $${countParams.length + 1} OR 
        email ILIKE $${countParams.length + 1} OR
        department ILIKE $${countParams.length + 1}
      )`
      countParams.push(`%${search}%`)
    }

    if (status) {
      countQuery += ` AND status = $${countParams.length + 1}`
      countParams.push(status)
    }

    const countResult = await sql.query(countQuery, countParams)
    const total = Number.parseInt(countResult.rows[0].total)

    return NextResponse.json({
      success: true,
      data: {
        pendingEmployees: result.rows,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      },
    })
  } catch (error) {
    console.error("Error fetching pending employees:", error)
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
