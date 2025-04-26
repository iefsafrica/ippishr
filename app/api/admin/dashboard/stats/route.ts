import { NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function GET() {
  try {
    // Check if tables exist before querying
    let totalEmployees = 0
    let pendingApprovals = 0
    let documentsVerified = 0
    let documentsRejected = 0

    try {
      // Query for total employees - with error handling for each query
      const totalEmployeesResult = await db.query(`
        SELECT COUNT(*) as count FROM employees
      `)
      totalEmployees = Number.parseInt(totalEmployeesResult.rows[0]?.count || "0")
    } catch (err) {
      console.warn("Error counting employees:", err)
      // Continue with default value
    }

    try {
      // Query for pending approvals
      const pendingApprovalsResult = await db.query(`
        SELECT COUNT(*) as count FROM registrations WHERE status = 'pending_approval'
      `)
      pendingApprovals = Number.parseInt(pendingApprovalsResult.rows[0]?.count || "0")
    } catch (err) {
      console.warn("Error counting pending approvals:", err)
      // Continue with default value
    }

    try {
      // Query for verified documents
      const documentsVerifiedResult = await db.query(`
        SELECT COUNT(*) as count FROM document_uploads WHERE verification_status = 'verified'
      `)
      documentsVerified = Number.parseInt(documentsVerifiedResult.rows[0]?.count || "0")
    } catch (err) {
      console.warn("Error counting verified documents:", err)
      // Continue with default value
    }

    try {
      // Query for rejected documents
      const documentsRejectedResult = await db.query(`
        SELECT COUNT(*) as count FROM document_uploads WHERE verification_status = 'rejected'
      `)
      documentsRejected = Number.parseInt(documentsRejectedResult.rows[0]?.count || "0")
    } catch (err) {
      console.warn("Error counting rejected documents:", err)
      // Continue with default value
    }

    return NextResponse.json({
      success: true,
      data: {
        totalEmployees,
        pendingApprovals,
        documentsVerified,
        documentsRejected,
      },
    })
  } catch (error) {
    console.error("Error fetching dashboard stats:", error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to fetch dashboard statistics",
      },
      { status: 500 },
    )
  }
}
