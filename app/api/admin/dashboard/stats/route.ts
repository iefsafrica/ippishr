import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

export async function GET() {
  try {
    const sql = neon(process.env.DATABASE_URL!)

    // Default values in case of database issues
    let stats = {
      totalEmployees: 0,
      activeEmployees: 0,
      pendingRegistrations: 0,
      pendingDocuments: 0,
      verifiedDocuments: 0,
      rejectedDocuments: 0,
    }

    try {
      // Check if tables exist before querying
      const tablesExist = await checkTablesExist(sql)

      if (tablesExist) {
        // Get all stats in a single query for better performance
        const statsQuery = `
          SELECT
            (SELECT COUNT(*) FROM employees WHERE status != 'deleted') as total_employees,
            (SELECT COUNT(*) FROM employees WHERE status = 'active') as active_employees,
            (SELECT COUNT(*) FROM pending_employees WHERE status = 'pending_approval') as pending_registrations,
            (SELECT COUNT(*) FROM document_uploads WHERE verification_status = 'pending') as pending_documents,
            (SELECT COUNT(*) FROM document_uploads WHERE verification_status = 'verified') as verified_documents,
            (SELECT COUNT(*) FROM document_uploads WHERE verification_status = 'rejected') as rejected_documents
        `

        const result = await sql.query(statsQuery)

        if (result.rows.length > 0) {
          const row = result.rows[0]
          stats = {
            totalEmployees: Number(row.total_employees || 0),
            activeEmployees: Number(row.active_employees || 0),
            pendingRegistrations: Number(row.pending_registrations || 0),
            pendingDocuments: Number(row.pending_documents || 0),
            verifiedDocuments: Number(row.verified_documents || 0),
            rejectedDocuments: Number(row.rejected_documents || 0),
          }
        }
      } else {
        console.warn("Required tables don't exist yet. Using default values.")
      }
    } catch (dbError) {
      console.error("Database error:", dbError)
      // Continue with default values
    }

    return NextResponse.json({
      success: true,
      data: stats,
    })
  } catch (error) {
    console.error("Error fetching dashboard stats:", error)
    // Return default data instead of an error
    return NextResponse.json({
      success: true,
      data: {
        totalEmployees: 0,
        activeEmployees: 0,
        pendingRegistrations: 0,
        pendingDocuments: 0,
        verifiedDocuments: 0,
        rejectedDocuments: 0,
      },
      message: "Using default data due to an error",
    })
  }
}

// Helper function to check if required tables exist
async function checkTablesExist(sql: any) {
  try {
    const query = `
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_name = 'employees'
      ) as employees_exist,
      EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_name = 'pending_employees'
      ) as pending_employees_exist,
      EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_name = 'registrations'
      ) as registrations_exist,
      EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_name = 'document_uploads'
      ) as documents_exist
    `

    const result = await sql.query(query)

    if (result.rows.length === 0) return false

    const { employees_exist, pending_employees_exist, registrations_exist, documents_exist } = result.rows[0]

    // We need at least employees and pending_employees tables to exist
    return employees_exist && pending_employees_exist
  } catch (error) {
    console.error("Error checking tables:", error)
    return false
  }
}
