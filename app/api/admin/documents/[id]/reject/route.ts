import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth-options"

export async function POST(request: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const documentId = params.id
    const { comment } = await request.json()

    if (!comment || comment.trim() === "") {
      return NextResponse.json({ error: "Comment is required for document rejection" }, { status: 400 })
    }

    // Begin transaction
    await db.execute("BEGIN")

    // Get document details first
    const getDocQuery = `
      SELECT d.*, r.registration_id
      FROM document_uploads d
      JOIN registrations r ON d.registration_id = r.registration_id
      WHERE d.id = $1
    `
    const docResult = await db.execute(getDocQuery, [documentId])

    if (docResult.rows.length === 0) {
      await db.execute("ROLLBACK")
      return NextResponse.json({ error: "Document not found" }, { status: 404 })
    }

    const document = docResult.rows[0]
    const registrationId = document.registration_id

    // Update registration status to rejected
    const updateRegQuery = `
      UPDATE registrations
      SET status = 'rejected', 
          rejected_at = NOW(),
          comments = CASE 
            WHEN comments IS NULL THEN $2
            ELSE comments || E'\\n' || $2
          END,
          updated_at = NOW()
      WHERE registration_id = $1
      RETURNING *
    `

    await db.execute(updateRegQuery, [registrationId, `Document rejected: ${comment}`])

    // Log activity
    const logActivityQuery = `
      INSERT INTO registration_history (
        registration_id, 
        action, 
        details, 
        performed_by, 
        performed_at
      )
      VALUES ($1, $2, $3, $4, NOW())
    `

    await db.execute(logActivityQuery, [
      registrationId,
      "document_rejected",
      `Document rejected with reason: ${comment}`,
      session.user.email,
    ])

    // Commit transaction
    await db.execute("COMMIT")

    // Return updated document
    const getUpdatedDocQuery = `
      SELECT 
        d.id,
        CASE 
          WHEN d.appointment_letter_path IS NOT NULL THEN 'Appointment Letter'
          WHEN d.educational_certificates_path IS NOT NULL THEN 'Educational Certificate'
          WHEN d.promotion_letter_path IS NOT NULL THEN 'Promotion Letter'
          WHEN d.other_documents_path IS NOT NULL THEN 'Other Document'
          WHEN d.profile_image_path IS NOT NULL THEN 'Profile Image'
          WHEN d.signature_path IS NOT NULL THEN 'Signature'
        END as name,
        CASE 
          WHEN d.appointment_letter_path IS NOT NULL THEN 'Appointment Letter'
          WHEN d.educational_certificates_path IS NOT NULL THEN 'Educational Certificate'
          WHEN d.promotion_letter_path IS NOT NULL THEN 'Promotion Letter'
          WHEN d.other_documents_path IS NOT NULL THEN 'Other Document'
          WHEN d.profile_image_path IS NOT NULL THEN 'Profile Image'
          WHEN d.signature_path IS NOT NULL THEN 'Signature'
        END as type,
        CONCAT(p.title, ' ', p.first_name, ' ', p.surname) as employee_name,
        r.registration_id as employee_id,
        'rejected' as status,
        d.upload_date
      FROM document_uploads d
      JOIN registrations r ON d.registration_id = r.registration_id
      JOIN personal_info p ON r.registration_id = p.registration_id
      WHERE d.id = $1
    `

    const updatedDoc = await db.execute(getUpdatedDocQuery, [documentId])

    return NextResponse.json({
      success: true,
      data: updatedDoc.rows[0],
      message: "Document rejected successfully",
    })
  } catch (error) {
    // Rollback on error
    await db.execute("ROLLBACK")

    console.error("Error rejecting document:", error)
    return NextResponse.json(
      {
        error: "Failed to reject document",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
