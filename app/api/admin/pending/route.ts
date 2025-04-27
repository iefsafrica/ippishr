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
  console.log("GET /api/admin/pending - Starting request")

  try {
    // Check if DATABASE_URL is defined
    if (!process.env.DATABASE_URL) {
      console.error("DATABASE_URL environment variable is not defined")
      return NextResponse.json(
        {
          success: false,
          error: "DATABASE_URL environment variable is not defined",
          errorCode: "DB_URL_MISSING",
        },
        { status: 500 },
      )
    }

    // Log database URL (partially masked for security)
    const dbUrlMasked = process.env.DATABASE_URL
      ? `${process.env.DATABASE_URL.split("@")[0].substring(0, 15)}...`
      : "Not available"
    console.log(`Database URL: ${dbUrlMasked}`)

    // Initialize database connection
    console.log("Initializing database connection")
    const sql = neon(process.env.DATABASE_URL)

    // Test connection with a simple query
    console.log("Testing database connection...")
    try {
      const connectionTest = await sql`SELECT 1 as connection_test`
      if (!connectionTest || !connectionTest[0] || connectionTest[0].connection_test !== 1) {
        console.error("Database connection test failed")
        return NextResponse.json(
          {
            success: false,
            error: "Database connection test failed",
            errorCode: "DB_CONNECTION_FAILED",
          },
          { status: 500 },
        )
      }
    } catch (connError) {
      console.error("Database connection error:", connError)
      return NextResponse.json(
        {
          success: false,
          error: "Failed to connect to database",
          details: connError instanceof Error ? connError.message : String(connError),
          errorCode: "DB_CONNECTION_ERROR",
        },
        { status: 500 },
      )
    }

    // Check if the pending_employees table exists
    console.log("Checking if pending_employees table exists")
    const tableReady = await tableExists("pending_employees")

    if (!tableReady) {
      console.log("pending_employees table does not exist")
      return NextResponse.json(
        {
          success: false,
          error: "The pending_employees table does not exist. Please set it up in the diagnostics page.",
          errorCode: "TABLE_NOT_FOUND",
        },
        { status: 404 },
      )
    }

    console.log("pending_employees table exists, proceeding with query")

    // Parse query parameters
    const { searchParams } = new URL(request.url)
    const search = searchParams.get("search") || ""
    const status = searchParams.get("status") || "all"
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "10")
    const offset = (page - 1) * limit

    console.log(`Query params: search=${search}, status=${status}, page=${page}, limit=${limit}`)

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

    // Get total count for pagination
    console.log("Executing count query")
    const countQuery = `
      SELECT COUNT(*) as total
      FROM pending_employees
      ${whereClause}
    `

    let countResult
    try {
      countResult = await sql.query(countQuery, ...params)
    } catch (countError) {
      console.error("Error executing count query:", countError)
      return NextResponse.json(
        {
          success: false,
          error: "Failed to count pending employees",
          details: countError instanceof Error ? countError.message : String(countError),
          errorCode: "COUNT_QUERY_FAILED",
        },
        { status: 500 },
      )
    }

    const total = Number.parseInt(countResult.rows[0].total)
    const totalPages = Math.ceil(total / limit)

    console.log(`Found ${total} total records, ${totalPages} pages`)

    // Main query with pagination
    console.log("Executing main query")
    const query = `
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

    let result
    try {
      result = await sql.query(query, ...params)
    } catch (queryError) {
      console.error("Error executing main query:", queryError)
      return NextResponse.json(
        {
          success: false,
          error: "Failed to query pending employees",
          details: queryError instanceof Error ? queryError.message : String(queryError),
          errorCode: "MAIN_QUERY_FAILED",
        },
        { status: 500 },
      )
    }

    console.log(`Retrieved ${result.rows.length} records`)

    return NextResponse.json({
      success: true,
      data: {
        pendingEmployees: result.rows,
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
        stack: error instanceof Error ? error.stack : undefined,
        timestamp: new Date().toISOString(),
      },
      { status: 500 },
    )
  }
}
