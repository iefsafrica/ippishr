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

    // Initialize database connection with error handling
    console.log("Initializing database connection")
    let sql
    try {
      sql = neon(process.env.DATABASE_URL)
    } catch (connInitError) {
      console.error("Failed to initialize database connection:", connInitError)
      return NextResponse.json(
        {
          success: false,
          error: "Failed to initialize database connection",
          details: connInitError instanceof Error ? connInitError.message : String(connInitError),
          errorCode: "DB_INIT_ERROR",
        },
        { status: 500 },
      )
    }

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
      console.log("Database connection successful")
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

    // Use a simpler query approach with better error handling
    try {
      // Get total count for pagination
      console.log("Executing count query")
      let countQuery

      if (search && status !== "all") {
        countQuery = await sql`
          SELECT COUNT(*) as total
          FROM pending_employees
          WHERE (surname ILIKE ${"%" + search + "%"} OR firstname ILIKE ${"%" + search + "%"} OR email ILIKE ${"%" + search + "%"} OR registration_id ILIKE ${"%" + search + "%"})
          AND status = ${status}
        `
      } else if (search) {
        countQuery = await sql`
          SELECT COUNT(*) as total
          FROM pending_employees
          WHERE (surname ILIKE ${"%" + search + "%"} OR firstname ILIKE ${"%" + search + "%"} OR email ILIKE ${"%" + search + "%"} OR registration_id ILIKE ${"%" + search + "%"})
        `
      } else if (status !== "all") {
        countQuery = await sql`
          SELECT COUNT(*) as total
          FROM pending_employees
          WHERE status = ${status}
        `
      } else {
        countQuery = await sql`
          SELECT COUNT(*) as total
          FROM pending_employees
        `
      }

      const total = Number.parseInt(countQuery[0].total)
      const totalPages = Math.ceil(total / limit)

      console.log(`Found ${total} total records, ${totalPages} pages`)

      // Main query with pagination - include metadata column
      console.log("Executing main query")
      let result

      if (search && status !== "all") {
        result = await sql`
          SELECT 
            id, 
            registration_id as "registrationId", 
            surname,
            firstname,
            email, 
            department, 
            position, 
            status, 
            submission_date as "submissionDate",
            created_at as "createdAt",
            updated_at as "updatedAt",
            source,
            metadata
          FROM pending_employees
          WHERE (surname ILIKE ${"%" + search + "%"} OR firstname ILIKE ${"%" + search + "%"} OR email ILIKE ${"%" + search + "%"} OR registration_id ILIKE ${"%" + search + "%"})
          AND status = ${status}
          ORDER BY submission_date DESC
          LIMIT ${limit} OFFSET ${offset}
        `
      } else if (search) {
        result = await sql`
          SELECT 
            id, 
            registration_id as "registrationId", 
            surname,
            firstname,
            email, 
            department, 
            position, 
            status, 
            submission_date as "submissionDate",
            created_at as "createdAt",
            updated_at as "updatedAt",
            source,
            metadata
          FROM pending_employees
          WHERE (surname ILIKE ${"%" + search + "%"} OR firstname ILIKE ${"%" + search + "%"} OR email ILIKE ${"%" + search + "%"} OR registration_id ILIKE ${"%" + search + "%"})
          ORDER BY submission_date DESC
          LIMIT ${limit} OFFSET ${offset}
        `
      } else if (status !== "all") {
        result = await sql`
          SELECT 
            id, 
            registration_id as "registrationId", 
            surname,
            firstname,
            email, 
            department, 
            position, 
            status, 
            submission_date as "submissionDate",
            created_at as "createdAt",
            updated_at as "updatedAt",
            source,
            metadata
          FROM pending_employees
          WHERE status = ${status}
          ORDER BY submission_date DESC
          LIMIT ${limit} OFFSET ${offset}
        `
      } else {
        result = await sql`
          SELECT 
            id, 
            registration_id as "registrationId", 
            surname,
            firstname,
            email, 
            department, 
            position, 
            status, 
            submission_date as "submissionDate",
            created_at as "createdAt",
            updated_at as "updatedAt",
            source,
            metadata
          FROM pending_employees
          ORDER BY submission_date DESC
          LIMIT ${limit} OFFSET ${offset}
        `
      }

      console.log(`Retrieved ${result.length} records`)

      // Process the results to extract metadata fields
      const processedResults = result.map((record) => {
        const processed = { ...record }

        // If metadata exists, extract its fields to the top level
        if (record.metadata) {
          try {
            const metadata = typeof record.metadata === "string" ? JSON.parse(record.metadata) : record.metadata

            Object.entries(metadata).forEach(([key, value]) => {
              // Don't override existing fields
              if (!processed[key]) {
                processed[key] = value
              }
            })
          } catch (error) {
            console.error("Error processing metadata:", error)
          }
        }

        return processed
      })

      return NextResponse.json({
        success: true,
        data: {
          pendingEmployees: processedResults,
          pagination: {
            page,
            limit,
            total,
            totalPages,
          },
        },
      })
    } catch (queryError) {
      console.error("Error executing query:", queryError)
      return NextResponse.json(
        {
          success: false,
          error: "Failed to query pending employees",
          details: queryError instanceof Error ? queryError.message : String(queryError),
          errorCode: "QUERY_FAILED",
        },
        { status: 500 },
      )
    }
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
