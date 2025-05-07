import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"

export async function GET() {
  try {
    const sql = neon(process.env.DATABASE_URL!)

    // Default values in case of database issues
    const stats = {
      totalEmployees: 0,
      activeEmployees: 0,
      pendingRegistrations: 0,
      pendingDocuments: 0,
      verifiedDocuments: 0,
      rejectedDocuments: 0,
    }

    try {
      // First, check which tables exist in the database
      const tablesQuery = `
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public'
      `

      // Add proper error handling for the database query
      let tables = []
      try {
        const tablesResult = await sql.query(tablesQuery)

        // Check if tablesResult and tablesResult.rows exist before mapping
        if (tablesResult && Array.isArray(tablesResult.rows)) {
          tables = tablesResult.rows.map((row) => row.table_name)
          console.log("Available tables:", tables)
        } else {
          console.warn("Query returned unexpected result format:", tablesResult)
        }
      } catch (queryError) {
        console.error("Error querying tables:", queryError)
        // Continue with empty tables array
      }

      // Build dynamic queries based on available tables
      const queries = []

      // Check for employees table
      if (tables.includes("employees")) {
        queries.push(`
          SELECT 
            COUNT(*) as total_employees,
            COUNT(CASE WHEN status = 'active' THEN 1 END) as active_employees
          FROM employees
        `)
      }

      // Check for pending_employees table
      if (tables.includes("pending_employees")) {
        queries.push(`
          SELECT COUNT(*) as pending_registrations
          FROM pending_employees 
          WHERE status = 'pending_approval'
        `)
      }

      // Check for documents table
      if (tables.includes("documents")) {
        queries.push(`
          SELECT
            COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_documents,
            COUNT(CASE WHEN status = 'verified' THEN 1 END) as verified_documents,
            COUNT(CASE WHEN status = 'rejected' THEN 1 END) as rejected_documents
          FROM documents
        `)
      }
      // Alternative document_uploads table
      else if (tables.includes("document_uploads")) {
        queries.push(`
          SELECT
            COUNT(CASE WHEN verification_status = 'pending' THEN 1 END) as pending_documents,
            COUNT(CASE WHEN verification_status = 'verified' THEN 1 END) as verified_documents,
            COUNT(CASE WHEN verification_status = 'rejected' THEN 1 END) as rejected_documents
          FROM document_uploads
        `)
      }

      // Execute all queries and merge results
      for (const query of queries) {
        try {
          const result = await sql.query(query)
          if (result && result.rows && result.rows.length > 0) {
            const row = result.rows[0]

            // Update stats with actual values
            if (row.total_employees !== undefined) stats.totalEmployees = Number(row.total_employees || 0)

            if (row.active_employees !== undefined) stats.activeEmployees = Number(row.active_employees || 0)

            if (row.pending_registrations !== undefined)
              stats.pendingRegistrations = Number(row.pending_registrations || 0)

            if (row.pending_documents !== undefined) stats.pendingDocuments = Number(row.pending_documents || 0)

            if (row.verified_documents !== undefined) stats.verifiedDocuments = Number(row.verified_documents || 0)

            if (row.rejected_documents !== undefined) stats.rejectedDocuments = Number(row.rejected_documents || 0)
          }
        } catch (queryError) {
          console.error("Error executing query:", query, queryError)
          // Continue with next query
        }
      }

      console.log("Dashboard stats:", stats)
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
