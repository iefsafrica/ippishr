import { NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function GET(request: Request) {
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
    let query = `
      SELECT 
        r.registration_id as id,
        CONCAT(p.title, ' ', p.first_name, ' ', p.surname) as name,
        p.email,
        e.department,
        e.rank_position as position,
        r.status,
        r.source,
        r.submitted_at as submission_date
      FROM registrations r
      JOIN personal_info p ON r.registration_id = p.registration_id
      LEFT JOIN employment_info e ON r.registration_id = e.registration_id
      WHERE r.status = 'pending_approval'
    `

    // Add search filter
    if (search) {
      query += ` AND (
        p.first_name ILIKE '%${search}%' OR 
        p.surname ILIKE '%${search}%' OR 
        p.email ILIKE '%${search}%' OR 
        r.registration_id ILIKE '%${search}%'
      )`
    }

    // Add date filter
    if (date !== "all") {
      if (date === "today") {
        query += ` AND DATE(r.submitted_at) = CURRENT_DATE`
      } else if (date === "week") {
        query += ` AND r.submitted_at >= CURRENT_DATE - INTERVAL '7 days'`
      } else if (date === "month") {
        query += ` AND r.submitted_at >= CURRENT_DATE - INTERVAL '30 days'`
      }
    }

    // Add department filter
    if (department !== "all") {
      query += ` AND e.department = '${department}'`
    }

    // Add source filter
    if (source !== "all") {
      query += ` AND r.source = '${source}'`
    }

    // Add status filter (for sub-statuses within pending_approval)
    if (status !== "all") {
      query += ` AND r.sub_status = '${status}'`
    }

    // Add order by and pagination
    query += ` ORDER BY r.submitted_at DESC LIMIT ${limit} OFFSET ${offset}`

    // Get total count for pagination
    let countQuery = `
      SELECT COUNT(*) as total
      FROM registrations r
      JOIN personal_info p ON r.registration_id = p.registration_id
      LEFT JOIN employment_info e ON r.registration_id = e.registration_id
      WHERE r.status = 'pending_approval'
    `

    // Add search filter to count query
    if (search) {
      countQuery += ` AND (
        p.first_name ILIKE '%${search}%' OR 
        p.surname ILIKE '%${search}%' OR 
        p.email ILIKE '%${search}%' OR 
        r.registration_id ILIKE '%${search}%'
      )`
    }

    // Add date filter to count query
    if (date !== "all") {
      if (date === "today") {
        countQuery += ` AND DATE(r.submitted_at) = CURRENT_DATE`
      } else if (date === "week") {
        countQuery += ` AND r.submitted_at >= CURRENT_DATE - INTERVAL '7 days'`
      } else if (date === "month") {
        countQuery += ` AND r.submitted_at >= CURRENT_DATE - INTERVAL '30 days'`
      }
    }

    // Add department filter to count query
    if (department !== "all") {
      countQuery += ` AND e.department = '${department}'`
    }

    // Add source filter to count query
    if (source !== "all") {
      countQuery += ` AND r.source = '${source}'`
    }

    // Add status filter to count query
    if (status !== "all") {
      countQuery += ` AND r.sub_status = '${status}'`
    }

    const [result, countResult] = await Promise.all([db.execute(query), db.execute(countQuery)])

    const total = Number.parseInt(countResult.rows[0].total)
    const totalPages = Math.ceil(total / limit)

    // Check for missing fields in each registration
    const pendingEmployees = await Promise.all(
      result.rows.map(async (employee) => {
        // Check for missing fields
        const missingFieldsQuery = `
        SELECT 
          CASE WHEN p.phone_number IS NULL OR p.phone_number = '' THEN 'phone' ELSE NULL END,
          CASE WHEN p.address_state_of_residence IS NULL OR p.address_state_of_residence = '' THEN 'address' ELSE NULL END,
          CASE WHEN p.next_of_kin_phone_number IS NULL OR p.next_of_kin_phone_number = '' THEN 'emergency_contact' ELSE NULL END,
          CASE WHEN e.account_number IS NULL OR e.account_number = '' THEN 'bank_details' ELSE NULL END,
          CASE WHEN e.educational_background IS NULL OR e.educational_background = '' THEN 'qualification' ELSE NULL END
        FROM registrations r
        JOIN personal_info p ON r.registration_id = p.registration_id
        LEFT JOIN employment_info e ON r.registration_id = e.registration_id
        WHERE r.registration_id = '${employee.id}'
      `

        const missingFieldsResult = await db.execute(missingFieldsQuery)
        const missingFields = Object.values(missingFieldsResult.rows[0]).filter((field) => field !== null)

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
        error: "Failed to fetch pending employees",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
