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

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "10")
    const search = searchParams.get("search") || ""
    const status = searchParams.get("status") || ""

    const offset = (page - 1) * limit

    // Check if DATABASE_URL is configured
    if (!process.env.DATABASE_URL) {
      throw new Error("DATABASE_URL environment variable is not configured")
    }

    // Initialize Neon SQL client
    const sql = neon(process.env.DATABASE_URL)

    // Check if the table exists
    const tableExistsResult = await tableExists("pending_employees")
    if (!tableExistsResult) {
      return NextResponse.json(
        {
          success: false,
          error: "The pending_employees table does not exist in the database",
          errorCode: "TABLE_NOT_FOUND",
        },
        { status: 404 },
      )
    }

    // Build the query with filters
    let queryText = `
      SELECT * FROM pending_employees 
      WHERE 1=1
    `

    const params: any[] = []

    if (search) {
      queryText += ` AND (
        surname ILIKE $${params.length + 1} OR 
        firstname ILIKE $${params.length + 1} OR 
        email ILIKE $${params.length + 1} OR
        department ILIKE $${params.length + 1}
      )`
      params.push(`%${search}%`)
    }

    if (status && status !== "all") {
      queryText += ` AND status = $${params.length + 1}`
      params.push(status)
    }

    // Add ORDER BY to sort in descending order by created_at
    queryText += ` ORDER BY created_at DESC`

    // Add pagination
    queryText += ` LIMIT $${params.length + 1} OFFSET $${params.length + 2}`
    params.push(limit, offset)

    console.log("Executing query:", queryText, "with params:", params)

    // Execute the query using neon's tagged template literal
    const result = await sql.query(queryText, params)

    console.log("Query result:", result.rows.length, "rows returned")

    // Get total count for pagination
    let countQueryText = `
      SELECT COUNT(*) as total FROM pending_employees 
      WHERE 1=1
    `

    const countParams: any[] = []

    if (search) {
      countQueryText += ` AND (
        surname ILIKE $${countParams.length + 1} OR 
        firstname ILIKE $${countParams.length + 1} OR 
        email ILIKE $${countParams.length + 1} OR
        department ILIKE $${countParams.length + 1}
      )`
      countParams.push(`%${search}%`)
    }

    if (status && status !== "all") {
      countQueryText += ` AND status = $${countParams.length + 1}`
      countParams.push(status)
    }

    const countResult = await sql.query(countQueryText, countParams)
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
        error: "Failed to fetch pending employees from database",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
