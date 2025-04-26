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
    const whereConditions = ["r.status = 'pending_approval'"]

    // Add search filter
    if (search) {
      whereConditions.push(`(
        p.first_name ILIKE $${queryParams.length + 1} OR 
        p.surname ILIKE $${queryParams.length + 1} OR 
        p.email ILIKE $${queryParams.length + 1} OR 
        r.registration_id ILIKE $${queryParams.length + 1}
      )`)
      queryParams.push(`%${search}%`)
    }

    // Add date filter
    if (date !== "all") {
      if (date === "today") {
        whereConditions.push(`DATE(r.submitted_at) = CURRENT_DATE`)
      } else if (date === "week") {
        whereConditions.push(`r.submitted_at >= CURRENT_DATE - INTERVAL '7 days'`)
      } else if (date === "month") {
        whereConditions.push(`r.submitted_at >= CURRENT_DATE - INTERVAL '30 days'`)
      }
    }

    // Add department filter
    if (department !== "all") {
      whereConditions.push(`e.department = $${queryParams.length + 1}`)
      queryParams.push(department)
    }

    // Add source filter
    if (source !== "all") {
      whereConditions.push(`r.source = $${queryParams.length + 1}`)
      queryParams.push(source)
    }

    // Add status filter (for sub-statuses within pending_approval)
    if (status !== "all") {
      whereConditions.push(`r.sub_status = $${queryParams.length + 1}`)
      queryParams.push(status)
    }

    // Combine where conditions
    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(" AND ")}` : ""

    // Get total count for pagination
    const countQuery = `
      SELECT COUNT(*) as total
      FROM registrations r
      LEFT JOIN personal_info p ON r.registration_id = p.registration_id
      LEFT JOIN employment_info e ON r.registration_id = e.registration_id
      ${whereClause}
    `

    const countResult = await sql.unsafe(countQuery, ...queryParams)
    const total = Number.parseInt(countResult[0].total)
    const totalPages = Math.ceil(total / limit)

    // Main query with pagination
    const query = `
      SELECT 
        r.registration_id as id,
        CONCAT(COALESCE(p.title, ''), ' ', COALESCE(p.first_name, ''), ' ', COALESCE(p.surname, '')) as name,
        COALESCE(p.email, 'email@example.com') as email,
        COALESCE(e.department, 'Not Specified') as department,
        COALESCE(e.rank_position, 'Not Specified') as position,
        COALESCE(r.sub_status, r.status) as status,
        r.source,
        r.submitted_at as submission_date
      FROM registrations r
      LEFT JOIN personal_info p ON r.registration_id = p.registration_id
      LEFT JOIN employment_info e ON r.registration_id = e.registration_id
      ${whereClause}
      ORDER BY r.submitted_at DESC
      LIMIT ${limit} OFFSET ${offset}
    `

    const result = await sql.unsafe(query, ...queryParams)

    // Check for missing fields in each registration
    const pendingEmployees = await Promise.all(
      result.map(async (employee) => {
        // Check for missing fields
        const missingFieldsQuery = `
          SELECT 
            CASE WHEN p.phone_number IS NULL OR p.phone_number = '' THEN 'phone' ELSE NULL END,
            CASE WHEN p.address_state_of_residence IS NULL OR p.address_state_of_residence = '' THEN 'address' ELSE NULL END,
            CASE WHEN p.next_of_kin_phone_number IS NULL OR p.next_of_kin_phone_number = '' THEN 'emergency_contact' ELSE NULL END,
            CASE WHEN e.account_number IS NULL OR e.account_number = '' THEN 'bank_details' ELSE NULL END,
            CASE WHEN e.educational_background IS NULL OR e.educational_background = '' THEN 'qualification' ELSE NULL END
          FROM registrations r
          LEFT JOIN personal_info p ON r.registration_id = p.registration_id
          LEFT JOIN employment_info e ON r.registration_id = e.registration_id
          WHERE r.registration_id = $1
        `

        const missingFieldsResult = await sql.unsafe(missingFieldsQuery, [employee.id])
        const missingFields = Object.values(missingFieldsResult[0])
          .filter((field) => field !== null)
          .map((field) => field as string)

        return {
          ...employee,
          missingFields: missingFields.length > 0 ? missingFields : undefined,
        }
      }),
    )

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
