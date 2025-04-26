import { NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function POST(request: Request, { params }: { params: { id: string } }) {
  try {
    const documentId = params.id
    const { comment } = await request.json()

    if (!comment || comment.trim() === "") {
      return NextResponse.json(
        {
          error: "Comment is required for rejection",
        },
        { status: 400 },
      )
    }

    // Get document details
    const documentResult = await db.execute(`
      SELECT 
        d.*,
        r.registration_id
      FROM document_uploads d
      JOIN registrations r ON d.registration_id = r.registration_id
      WHERE d.id = '${documentId}'
    `)

    if (documentResult.rows.length === 0) {
      return NextResponse.json(
        {
          error: "Document not found",
        },
        { status: 404 },
      )
    }

    const document = documentResult.rows[0]

    // Update document status (in a real app, you'd have a separate status field for each document)
    // For now, we'll just add a verification record with rejected status
    await db.execute(`
      INSERT INTO document_verifications (
        document_id,
        registration_id,
        status,
        comment,
        verified_by,
        verified_at
      )
      VALUES (
        '${documentId}',
        '${document.registration_id}',
        'rejected',
        '${comment}',
        'Admin',
        CURRENT_TIMESTAMP
      )
      ON CONFLICT (document_id) 
      DO UPDATE SET 
        status = 'rejected',
        comment = '${comment}',
        verified_by = 'Admin',
        verified_at = CURRENT_TIMESTAMP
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
        '${document.registration_id}',
        'rejected',
        'Document rejected: ${documentId}. Reason: ${comment}',
        'Admin'
      )
    `)

    // In a real application, send email notification to the applicant

    return NextResponse.json({
      success: true,
      message: "Document rejected successfully",
    })
  } catch (error) {
    console.error("Reject document error:", error)
    return NextResponse.json(
      {
        error: "Failed to reject document",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
