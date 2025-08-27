import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth-options"

export async function POST(request: Request, { params }: { params: { registration_id: string } }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const registrationId = params.registration_id
    const { comment } = await request.json()

    // Begin transaction
    await db.query("BEGIN")

    // Get document by registration_id
    const getDocQuery = `
      SELECT d.*, r.registration_id
      FROM document_uploads d
      JOIN registrations r ON d.registration_id = r.registration_id
      WHERE d.registration_id = $1
    `
    const docResult = await db.query(getDocQuery, [registrationId])

    if (docResult.rows.length === 0) {
      await db.query("ROLLBACK")
      return NextResponse.json({ error: "Document not found" }, { status: 404 })
    }

    // Update registration status
    const updateRegQuery = `
      UPDATE registrations
      SET status = 'approved', 
          approved_at = NOW(),
          comments = CASE 
            WHEN comments IS NULL THEN $2
            ELSE comments || E'\\n' || $2
          END,
          updated_at = NOW()
      WHERE registration_id = $1
      RETURNING *
    `
    await db.query(updateRegQuery, [
      registrationId,
      comment ? `Document verified: ${comment}` : "Document verified",
    ])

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
    await db.query(logActivityQuery, [
      registrationId,
      "document_verified",
      comment ? `Document verified with comment: ${comment}` : "Document verified",
      session.user.email,
    ])

    // Commit
    await db.query("COMMIT")

    // Fetch updated document info
    const getUpdatedDocQuery = `
      SELECT 
        d.id,
        CONCAT(p.title, ' ', p.first_name, ' ', p.surname) as employee_name,
        r.registration_id as employee_id,
        'verified' as status,
        d.upload_date
      FROM document_uploads d
      JOIN registrations r ON d.registration_id = r.registration_id
      JOIN personal_info p ON r.registration_id = p.registration_id
      WHERE d.registration_id = $1
    `
    const updatedDoc = await db.query(getUpdatedDocQuery, [registrationId])

    return NextResponse.json({
      success: true,
      data: updatedDoc.rows[0],
      message: "Document verified successfully",
    })
  } catch (error) {
    await db.query("ROLLBACK")
    console.error("Error verifying document:", error)
    return NextResponse.json(
      {
        error: "Failed to verify document",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
