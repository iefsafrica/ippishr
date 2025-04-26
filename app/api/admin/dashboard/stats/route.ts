import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { sql } from "@neondatabase/serverless"

export async function GET() {
  try {
    // Query for total employees
    const totalEmployeesResult = await db.query(sql`
      SELECT COUNT(*) as count FROM employees
    `)

    // Query for pending approvals
    const pendingApprovalsResult = await db.query(sql`
      SELECT COUNT(*) as count FROM employees WHERE status = 'pending'
    `)

    // Query for verified documents
    const documentsVerifiedResult = await db.query(sql`
      SELECT COUNT(*) as count FROM documents WHERE status = 'verified'
    `)

    // Query for rejected documents
    const documentsRejectedResult = await db.query(sql`
      SELECT COUNT(*) as count FROM documents WHERE status = 'rejected'
    `)

    // Extract counts from results with fallbacks
    const totalEmployees = totalEmployeesResult?.rows?.[0]?.count
      ? Number.parseInt(totalEmployeesResult.rows[0].count)
      : 0
    const pendingApprovals = pendingApprovalsResult?.rows?.[0]?.count
      ? Number.parseInt(pendingApprovalsResult.rows[0].count)
      : 0
    const documentsVerified = documentsVerifiedResult?.rows?.[0]?.count
      ? Number.parseInt(documentsVerifiedResult.rows[0].count)
      : 0
    const documentsRejected = documentsRejectedResult?.rows?.[0]?.count
      ? Number.parseInt(documentsRejectedResult.rows[0].count)
      : 0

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
