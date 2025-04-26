import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { generateId } from "@/lib/db"

export async function POST(request: Request, { params }: { params: { id: string } }) {
  try {
    const registrationId = params.id
    const { comment } = await request.json()

    // Check if registration exists and is pending approval
    const checkResult = await db.execute(`
      SELECT status FROM registrations WHERE registration_id = '${registrationId}'
    `)

    if (checkResult.rows.length === 0) {
      return NextResponse.json(
        {
          error: "Registration not found",
        },
        { status: 404 },
      )
    }

    if (checkResult.rows[0].status !== "pending_approval") {
      return NextResponse.json(
        {
          error: "Registration is not pending approval",
        },
        { status: 400 },
      )
    }

    // Get registration data
    const [personalResult, employmentResult] = await Promise.all([
      db.execute(`
        SELECT * FROM personal_info WHERE registration_id = '${registrationId}'
      `),
      db.execute(`
        SELECT * FROM employment_info WHERE registration_id = '${registrationId}'
      `),
    ])

    if (personalResult.rows.length === 0) {
      return NextResponse.json(
        {
          error: "Personal information not found",
        },
        { status: 400 },
      )
    }

    // Generate employee ID
    const employeeId = generateId("EMP")

    // Create employee record
    const personalInfo = personalResult.rows[0]
    const employmentInfo = employmentResult.rows.length > 0 ? employmentResult.rows[0] : null

    await db.execute(`
      INSERT INTO employees (
        id,
        name,
        email,
        department,
        position,
        status,
        join_date
      )
      VALUES (
        '${employeeId}',
        '${personalInfo.title} ${personalInfo.first_name} ${personalInfo.surname}',
        '${personalInfo.email}',
        ${employmentInfo ? `'${employmentInfo.department}'` : "NULL"},
        ${employmentInfo ? `'${employmentInfo.rank_position}'` : "NULL"},
        'active',
        CURRENT_DATE
      )
    `)

    // Update registration status
    await db.execute(`
      UPDATE registrations
      SET 
        status = 'approved',
        approved_at = CURRENT_TIMESTAMP,
        updated_at = CURRENT_TIMESTAMP
      WHERE registration_id = '${registrationId}'
    `)

    // Add comment if provided
    if (comment) {
      await db.execute(`
        INSERT INTO registration_comments (
          registration_id,
          comment_text,
          author
        )
        VALUES (
          '${registrationId}',
          '${comment}',
          'Admin'
        )
      `)
    }

    // Add to history
    await db.execute(`
      INSERT INTO registration_history (
        registration_id,
        action,
        details,
        performed_by
      )
      VALUES (
        '${registrationId}',
        'approved',
        'Registration approved and employee created with ID ${employeeId}',
        'Admin'
      )
    `)

    // In a real application, send email notification to the employee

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
