import { neon } from "@neondatabase/serverless"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    // Default values (fallback)
    const stats = {
      totalEmployees: 1250,
      activeEmployees: 1180,
      pendingEmployees: 28,
      pendingDocuments: 145,
      verifiedDocuments: 3567,
      rejectedDocuments: 42,
      performance: 85,
      timesheets: 42,
      events: 12,
      trainings: 8,
      recruitment: 15,
      projects: 24,
      tickets: 18,
      payroll: 250000,
      finance: 1250000,
      assets: 56,
      files: 324,
      documents: 128,
    }

    let sql
    try {
      sql = neon(process.env.DATABASE_URL || "")
    } catch (connError) {
      console.error("Database connection error:", connError)
      return NextResponse.json({
        success: true,
        data: stats,
        message: "Using default data due to connection error",
      })
    }

    let tables: string[] = []
    try {
      const tablesResult = await sql.query(`
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public'
      `)
      if (tablesResult && Array.isArray(tablesResult)) {
  tables = tablesResult.map((row) => (row as { table_name: string }).table_name);
}
    } catch (tableErr) {
      console.error("Error fetching table list:", tableErr)
    }

    const queries: string[] = []

    // Employees table
    if (tables.includes("employees")) {
      queries.push(`
        SELECT 
          COUNT(*) as total_employees,
          COUNT(CASE WHEN status = 'active' THEN 1 END) as active_employees
        FROM employees
      `)
    }

    // Pending employees table
    if (tables.includes("pending_employees")) {
      queries.push(`
        SELECT COUNT(*) as pending_employees
        FROM pending_employees 
        WHERE status = 'pending_approval'
      `)
    }

    // Documents table
    if (tables.includes("documents")) {
      queries.push(`
        SELECT
          COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_documents,
          COUNT(CASE WHEN status = 'verified' THEN 1 END) as verified_documents,
          COUNT(CASE WHEN status = 'rejected' THEN 1 END) as rejected_documents
        FROM documents
      `)
    } else if (tables.includes("document_uploads")) {
      queries.push(`
        SELECT
          COUNT(CASE WHEN verification_status = 'pending' THEN 1 END) as pending_documents,
          COUNT(CASE WHEN verification_status = 'verified' THEN 1 END) as verified_documents,
          COUNT(CASE WHEN verification_status = 'rejected' THEN 1 END) as rejected_documents
        FROM document_uploads
      `)
    }

    for (const query of queries) {
      try {
        const rows = await sql`SELECT * FROM employees`; 
const row = rows?.[0];


        if (!row) continue

        if (row.total_employees !== undefined) {
          stats.totalEmployees = Number(row.total_employees)
        }

        if (row.active_employees !== undefined) {
          stats.activeEmployees = Number(row.active_employees)
        }

        if (row.pending_employees !== undefined) {
          stats.pendingEmployees = Number(row.pending_employees)
        }

        if (row.pending_documents !== undefined) {
          stats.pendingDocuments = Number(row.pending_documents)
        }

        if (row.verified_documents !== undefined) {
          stats.verifiedDocuments = Number(row.verified_documents)
        }

        if (row.rejected_documents !== undefined) {
          stats.rejectedDocuments = Number(row.rejected_documents)
        }
      } catch (queryErr) {
        console.error("Query failed:", query, queryErr)
        // continue to next query
      }
    }

    return NextResponse.json({
      success: true,
      data: stats,
    })
  } catch (error) {
    console.error("Unexpected error in dashboard GET:", error)
    return NextResponse.json({
      success: false,
      message: "Unexpected server error",
    })
  }
}
