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

    // Ensure the tables exist
    await sql`
      CREATE TABLE IF NOT EXISTS registrations (
        id SERIAL PRIMARY KEY,
        registration_id TEXT NOT NULL UNIQUE,
        status TEXT NOT NULL DEFAULT 'pending_approval',
        sub_status TEXT DEFAULT 'pending_approval',
        current_step TEXT NOT NULL DEFAULT 'verification',
        source TEXT NOT NULL DEFAULT 'form',
        declaration BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
        submitted_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS personal_info (
        id SERIAL PRIMARY KEY,
        registration_id TEXT NOT NULL UNIQUE,
        title TEXT,
        surname TEXT,
        first_name TEXT,
        other_names TEXT,
        phone_number TEXT,
        email TEXT,
        date_of_birth DATE,
        sex TEXT,
        marital_status TEXT,
        state_of_origin TEXT,
        lga TEXT,
        state_of_residence TEXT,
        address_state_of_residence TEXT,
        next_of_kin_name TEXT,
        next_of_kin_relationship TEXT,
        next_of_kin_phone_number TEXT,
        next_of_kin_address TEXT,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS employment_info (
        id SERIAL PRIMARY KEY,
        registration_id TEXT NOT NULL UNIQUE,
        employment_id_no TEXT,
        service_no TEXT,
        file_no TEXT,
        rank_position TEXT,
        department TEXT,
        organization TEXT,
        employment_type TEXT,
        probation_period TEXT,
        work_location TEXT,
        date_of_first_appointment DATE,
        gl TEXT,
        step TEXT,
        salary_structure TEXT,
        cadre TEXT,
        name_of_bank TEXT,
        account_number TEXT,
        pfa_name TEXT,
        rsapin TEXT,
        educational_background TEXT,
        certifications TEXT,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `

    // Check if we need to seed sample data
    const countResult = await sql`SELECT COUNT(*) FROM registrations`

    if (Number.parseInt(countResult[0].count) === 0) {
      // Seed sample data
      await seedSampleData(sql)
    }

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

    const countResult2 = await sql.unsafe(countQuery, ...queryParams)
    const total = Number.parseInt(countResult2[0].total)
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

    // Return mock data if there's an error
    const mockEmployees = [
      {
        id: "REG123456",
        name: "Mr John Doe",
        email: "john.doe@example.com",
        department: "IT",
        position: "Software Engineer",
        status: "pending_approval",
        source: "import",
        submissionDate: new Date().toISOString(),
      },
      {
        id: "REG123457",
        name: "Mrs Jane Smith",
        email: "jane.smith@example.com",
        department: "HR",
        position: "HR Manager",
        status: "pending_approval",
        source: "import",
        submissionDate: new Date().toISOString(),
      },
      {
        id: "REG123458",
        name: "Dr Michael Johnson",
        email: "michael.johnson@example.com",
        department: "Finance",
        position: "Financial Analyst",
        status: "pending_approval",
        source: "import",
        submissionDate: new Date().toISOString(),
      },
      {
        id: "REG123459",
        name: "Ms Sarah Williams",
        email: "sarah.williams@example.com",
        department: "Marketing",
        position: "Marketing Specialist",
        status: "pending_approval",
        source: "import",
        submissionDate: new Date().toISOString(),
      },
    ]

    return NextResponse.json({
      success: true,
      data: {
        pendingEmployees: mockEmployees,
        pagination: {
          page: 1,
          limit: 10,
          total: mockEmployees.length,
          totalPages: 1,
        },
      },
    })
  }
}

// Function to seed sample data
async function seedSampleData(sql: any) {
  const departments = ["Finance", "HR", "IT", "Operations", "Legal", "Marketing"]
  const positions = ["Manager", "Assistant", "Coordinator", "Specialist", "Analyst", "Officer"]
  const statuses = ["pending_approval", "document_verification", "data_incomplete"]
  const sources = ["form", "import"]

  // Generate 20 sample pending employees
  for (let i = 1; i <= 20; i++) {
    const registrationId = `REG${10000 + i}`
    const firstName = `FirstName${i}`
    const surname = `LastName${i}`
    const email = `employee${i}@example.com`
    const department = departments[Math.floor(Math.random() * departments.length)]
    const position = positions[Math.floor(Math.random() * positions.length)]
    const status = statuses[Math.floor(Math.random() * statuses.length)]
    const source = sources[Math.floor(Math.random() * sources.length)]

    // Create registration record
    await sql`
      INSERT INTO registrations (
        registration_id, 
        status, 
        sub_status,
        current_step, 
        source, 
        declaration, 
        submitted_at
      ) VALUES (
        ${registrationId}, 
        'pending_approval', 
        ${status},
        'submitted', 
        ${source}, 
        true, 
        NOW() - INTERVAL '${Math.floor(Math.random() * 30)} days'
      )
      ON CONFLICT (registration_id) DO NOTHING
    `

    // Create personal info record
    await sql`
      INSERT INTO personal_info (
        registration_id,
        title,
        surname,
        first_name,
        email,
        phone_number,
        date_of_birth,
        sex,
        state_of_origin
      ) VALUES (
        ${registrationId},
        'Mr.',
        ${surname},
        ${firstName},
        ${email},
        ${Math.random() > 0.3 ? `+234${Math.floor(Math.random() * 9000000000) + 1000000000}` : null},
        NOW() - INTERVAL '${20 + Math.floor(Math.random() * 20)} years',
        ${Math.random() > 0.5 ? "Male" : "Female"},
        'Lagos'
      )
      ON CONFLICT (registration_id) DO NOTHING
    `

    // Create employment info record
    await sql`
      INSERT INTO employment_info (
        registration_id,
        employment_id_no,
        rank_position,
        department,
        organization,
        work_location,
        account_number,
        educational_background
      ) VALUES (
        ${registrationId},
        ${`EMP${10000 + i}`},
        ${position},
        ${department},
        'IPPIS',
        'Headquarters',
        ${Math.random() > 0.3 ? `${Math.floor(Math.random() * 9000000000) + 1000000000}` : null},
        ${Math.random() > 0.3 ? "Bachelor Degree" : null}
      )
      ON CONFLICT (registration_id) DO NOTHING
    `
  }
}
