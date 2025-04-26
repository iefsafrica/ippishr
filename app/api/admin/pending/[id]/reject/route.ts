import { NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function POST(request: Request, { params }: { params: { id: string } }) {
  try {
    const registrationId = params.id
    const { comment } = await request.json()

    if (!comment || comment.trim() === "") {
      return NextResponse.json(
        {
          error: "Comment is required for rejection",
        },
        { status: 400 },
      )
    }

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

    // Update registration status
    await db.execute(`
      UPDATE registrations
      SET 
        status = 'rejected',
        rejected_at = CURRENT_TIMESTAMP,
        updated_at = CURRENT_TIMESTAMP
      WHERE registration_id = '${registrationId}'
    `)

    // Add comment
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
        'rejected',
        'Registration rejected: ${comment}',
        'Admin'
      )
    `)

    // In a real application, send email notification to the applicant

    return NextResponse.json({
      success: true,
      message: "Registration rejected successfully",
    })
  } catch (error) {
    console.error("Reject registration error:", error)
    return NextResponse.json(
      {
        error: "Failed to reject registration",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
