import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

export async function GET() {
  try {
    const sql = neon(process.env.DATABASE_URL!)

    // Get total employees count
    const totalEmployeesQuery = `
      SELECT COUNT(*) as count 
      FROM employees 
      WHERE status != 'deleted'
    `

    // Get active employees count
    const activeEmployeesQuery = `
      SELECT COUNT(*) as count 
      FROM employees 
      WHERE status = 'active'
    `

    // Get pending registrations count
    const pendingRegistrationsQuery = `
      SELECT COUNT(*) as count 
      FROM registrations 
      WHERE status = 'pending_approval'
    `

    // Get pending document verifications count
    const pendingDocumentsQuery = `
      SELECT COUNT(*) as count 
      FROM document_uploads 
      WHERE verification_status = 'pending'
    `

    // Get verified documents count
    const verifiedDocumentsQuery = `
      SELECT COUNT(*) as count 
      FROM document_uploads 
      WHERE verification_status = 'verified'
    `

    // Get rejected documents count
    const rejectedDocumentsQuery = `
      SELECT COUNT(*) as count 
      FROM document_uploads 
      WHERE verification_status = 'rejected'
    `

    // Execute all queries in parallel for better performance
    const [
      totalEmployeesResult,
      activeEmployeesResult,
      pendingRegistrationsResult,
      pendingDocumentsResult,
      verifiedDocumentsResult,
      rejectedDocumentsResult,
    ] = await Promise.all([
      sql.query(totalEmployeesQuery),
      sql.query(activeEmployeesQuery),
      sql.query(pendingRegistrationsQuery),
      sql.query(pendingDocumentsQuery),
      sql.query(verifiedDocumentsQuery),
      sql.query(rejectedDocumentsQuery),
    ])

    // Extract counts with safe fallbacks
    const totalEmployees = Number.parseInt(totalEmployeesResult.rows[0]?.count || "0")
    const activeEmployees = Number.parseInt(activeEmployeesResult.rows[0]?.count || "0")
    const pendingRegistrations = Number.parseInt(pendingRegistrationsResult.rows[0]?.count || "0")
    const pendingDocuments = Number.parseInt(pendingDocumentsResult.rows[0]?.count || "0")
    const verifiedDocuments = Number.parseInt(verifiedDocumentsResult.rows[0]?.count || "0")
    const rejectedDocuments = Number.parseInt(rejectedDocumentsResult.rows[0]?.count || "0")

    return NextResponse.json({
      success: true,
      data: {
        totalEmployees,
        activeEmployees,
        pendingRegistrations,
        pendingDocuments,
        verifiedDocuments,
        rejectedDocuments,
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
