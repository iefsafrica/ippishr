import { NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function POST(request: Request, { params }: { params: { employeeId: string } }) {
  try {
    const employeeId = params.employeeId
    const { comment } = await request.json()

    // Get all documents for the employee
    const documentsResult = await db.execute(`
      SELECT 
        d.id
      FROM document_uploads d
      WHERE d.registration_id = '${employeeId}'
    `)

    if (documentsResult.rows.length === 0) {
      return NextResponse.json(
        {
          error: "No documents found for this employee",
        },
        { status: 404 },
      )
    }

    // Update all documents status
    for (const doc of documentsResult.rows) {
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
          '${doc.id}',
          '${employeeId}',
          'verified',
          ${comment ? `'${comment}'` : "NULL"},
          'Admin',
          CURRENT_TIMESTAMP
        )
        ON CONFLICT (document_id) 
        DO UPDATE SET 
          status = 'verified',
          comment = ${comment ? `'${comment}'` : "NULL"},
          verified_by = 'Admin',
          verified_at = CURRENT_TIMESTAMP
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
        '${employeeId}',
        'verified',
        'All documents verified for employee',
        'Admin'
      )
    `)

    // In a real application, send email notification to the applicant

    return NextResponse.json({
      success: true,
      message: "All documents verified successfully",
      count: documentsResult.rows.length,
    })
  } catch (error) {
    console.error("Verify all documents error:", error)
    return NextResponse.json(
      {
        error: "Failed to verify all documents",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
