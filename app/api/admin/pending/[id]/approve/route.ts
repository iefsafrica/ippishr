import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"
import { enhancedEmailService } from "@/app/admin/services/enhanced-email-service"

export async function POST(request: Request, { params }: { params: { id: string } }) {
  const sql = neon(process.env.DATABASE_URL!)

  try {
    const registrationId = params.id
    const { comment } = await request.json()

    // Check if registration exists and is pending approval
    const checkResult = await sql`
      SELECT status FROM registrations WHERE registration_id = ${registrationId}
    `

    if (checkResult.length === 0) {
      return NextResponse.json(
        {
          error: "Registration not found",
        },
        { status: 404 },
      )
    }

    if (checkResult[0].status !== "pending_approval") {
      return NextResponse.json(
        {
          error: "Registration is not pending approval",
        },
        { status: 400 },
      )
    }

    // Get registration data
    const [personalResult, employmentResult, pendingResult] = await Promise.all([
      sql`
        SELECT * FROM personal_info WHERE registration_id = ${registrationId}
      `,
      sql`
        SELECT * FROM employment_info WHERE registration_id = ${registrationId}
      `,
      sql`
        SELECT * FROM pending_employees WHERE registration_id = ${registrationId}
      `,
    ])

    if (personalResult.length === 0 || pendingResult.length === 0) {
      return NextResponse.json(
        {
          error: "Employee information not found",
        },
        { status: 400 },
      )
    }

    // Get the employee ID from pending_employees or generate a new one
    let employeeId = pendingResult[0].employee_id

    if (!employeeId) {
      // Get the next employee ID from the sequence
      const idResult = await sql`SELECT nextval('employee_id_seq')`
      const nextId = idResult[0].nextval
      employeeId = `IPPIS${String(nextId).padStart(9, "0")}`
    }

    // Create employee record
    const personalInfo = personalResult[0]
    const employmentInfo = employmentResult.length > 0 ? employmentResult[0] : null
    const pendingEmployee = pendingResult[0]

    // Ensure employees table exists
    await sql`
      CREATE TABLE IF NOT EXISTS employees (
        id SERIAL PRIMARY KEY,
        employee_id TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        department TEXT,
        position TEXT,
        status TEXT NOT NULL DEFAULT 'active',
        join_date DATE NOT NULL DEFAULT CURRENT_DATE,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
        deleted_at TIMESTAMP
      )
    `

    // Create employee record
    await sql`
      INSERT INTO employees (
        employee_id,
        name,
        email,
        department,
        position,
        status,
        join_date
      )
      VALUES (
        ${employeeId},
        ${`${personalInfo.title || ""} ${personalInfo.first_name} ${personalInfo.surname}`.trim()},
        ${personalInfo.email},
        ${employmentInfo?.department || pendingEmployee.department || null},
        ${employmentInfo?.rank_position || pendingEmployee.position || null},
        'active',
        CURRENT_DATE
      )
    `

    // Update registration status
    await sql`
      UPDATE registrations
      SET 
        status = 'approved',
        approved_at = CURRENT_TIMESTAMP,
        updated_at = CURRENT_TIMESTAMP
      WHERE registration_id = ${registrationId}
    `

    // Update pending_employees status
    await sql`
      UPDATE pending_employees
      SET 
        status = 'approved',
        employee_id = ${employeeId},
        updated_at = CURRENT_TIMESTAMP
      WHERE registration_id = ${registrationId}
    `

    // Create registration_comments table if it doesn't exist
    await sql`
      CREATE TABLE IF NOT EXISTS registration_comments (
        id SERIAL PRIMARY KEY,
        registration_id TEXT NOT NULL,
        comment_text TEXT NOT NULL,
        author TEXT,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `

    // Add comment if provided
    if (comment) {
      await sql`
        INSERT INTO registration_comments (
          registration_id,
          comment_text,
          author
        )
        VALUES (
          ${registrationId},
          ${comment},
          'Admin'
        )
      `
    }

    // Create registration_history table if it doesn't exist
    await sql`
      CREATE TABLE IF NOT EXISTS registration_history (
        id SERIAL PRIMARY KEY,
        registration_id TEXT NOT NULL,
        action TEXT NOT NULL,
        details TEXT,
        performed_by TEXT,
        performed_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `

    // Add to history
    await sql`
      INSERT INTO registration_history (
        registration_id,
        action,
        details,
        performed_by
      )
      VALUES (
        ${registrationId},
        'approved',
        ${`Registration approved and employee created with ID ${employeeId}`},
        'Admin'
      )
    `

    // Send email notification to the employee
    try {
      await enhancedEmailService.sendApprovalNotification(
        personalInfo.email,
        `${personalInfo.first_name} ${personalInfo.surname}`,
        employeeId,
        comment,
      )
    } catch (emailError) {
      console.error("Failed to send approval email:", emailError)
      // Continue with the approval even if email fails
    }

    return NextResponse.json({
      success: true,
      data: {
        employeeId,
        message: "Registration approved successfully",
      },
    })
  } catch (error) {
    console.error("Approve registration error:", error)
    return NextResponse.json(
      {
        error: "Failed to approve registration",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
