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
    // Log database URL (partially masked for security)
    const dbUrlMasked = process.env.DATABASE_URL
      ? `${process.env.DATABASE_URL.split("@")[0].substring(0, 15)}...`
      : "Not available"
    console.log(`Database URL: ${dbUrlMasked}`)

    // Initialize database connection
    console.log("Initializing database connection")
    const sql = neon(process.env.DATABASE_URL!)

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
    const date = searchParams.get("date") || "all"
    const department = searchParams.get("department") || "all"
    const source = searchParams.get("source") || "all"
    const status = searchParams.get("status") || "all"
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "10")
    const offset = (page - 1) * limit

    console.log(
      `Query params: search=${search}, date=${date}, department=${department}, source=${source}, status=${status}, page=${page}, limit=${limit}`,
    )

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
    console.log("Executing count query")
    const countQuery = `
      SELECT COUNT(*) as total
      FROM pending_employees
      ${whereClause}
    `

    const countResult = await sql.unsafe(countQuery, ...queryParams)
    const total = Number.parseInt(countResult[0].total)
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
        source,
        submission_date as "submissionDate",
        missing_fields as "missingFields"
      FROM pending_employees
      ${whereClause}
      ORDER BY submission_date DESC
      LIMIT ${limit} OFFSET ${offset}
    `

    const result = await sql.unsafe(query, ...queryParams)
    console.log(`Retrieved ${result.length} records`)

    // Format dates and handle missing fields
    const pendingEmployees = result.map((employee) => ({
      ...employee,
      submissionDate: employee.submissionDate
        ? new Date(employee.submissionDate).toISOString()
        : new Date().toISOString(),
      missingFields: employee.missingFields || [],
    }))

    console.log("Successfully processed pending employees data")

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
        timestamp: new Date().toISOString(),
      },
      { status: 500 },
    )
  }
}
