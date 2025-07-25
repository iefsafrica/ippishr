import { neon } from "@neondatabase/serverless"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    let sql
    try {
      sql = neon(process.env.DATABASE_URL || "")
    } catch (connError) {
      console.error("Database connection error:", connError)
      return NextResponse.json({
        success: false,
        message: "Database connection error",
      }, { status: 500 })
    }

    // Check which tables exist
    let tables: string[] = []
    try {
      const tablesResult = await sql.query(`
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public'
      `)
      if (tablesResult && Array.isArray(tablesResult)) {
        tables = tablesResult.map((row) => (row as { table_name: string }).table_name)
      }
    } catch (tableErr) {
      console.error("Error fetching table list:", tableErr)
      return NextResponse.json({
        success: false,
        message: "Error fetching table list",
      }, { status: 500 })
    }

    // Initialize stats
    const stats = {
      totalEmployees: 0,
      activeEmployees: 0,
      pendingEmployees: 0,
      pendingDocuments: 0,
      verifiedDocuments: 0,
      rejectedDocuments: 0,
    }

    // Employees table
    if (tables.includes("employees")) {
      try {
        const rows = await sql.query(`
          SELECT 
            COUNT(*) as total_employees,
            COUNT(CASE WHEN status = 'active' THEN 1 END) as active_employees
          FROM employees
        `)
        const row = rows?.[0]
        if (row) {
          stats.totalEmployees = Number(row.total_employees)
          stats.activeEmployees = Number(row.active_employees)
        }
      } catch (err) {
        console.error("Error querying employees:", err)
      }
    }

    // Pending employees table
    if (tables.includes("pending_employees")) {
      try {
        const rows = await sql.query(`
          SELECT COUNT(*) as pending_employees
          FROM pending_employees 
          WHERE status = 'pending_approval'
        `)
        const row = rows?.[0]
        if (row) {
          stats.pendingEmployees = Number(row.pending_employees)
        }
      } catch (err) {
        console.error("Error querying pending_employees:", err)
      }
    }

    // Documents table
    if (tables.includes("documents")) {
      try {
        const rows = await sql.query(`
          SELECT
            COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_documents,
            COUNT(CASE WHEN status = 'verified' THEN 1 END) as verified_documents,
            COUNT(CASE WHEN status = 'rejected' THEN 1 END) as rejected_documents
          FROM documents
        `)
        const row = rows?.[0]
        if (row) {
          stats.pendingDocuments = Number(row.pending_documents)
          stats.verifiedDocuments = Number(row.verified_documents)
          stats.rejectedDocuments = Number(row.rejected_documents)
        }
      } catch (err) {
        console.error("Error querying documents:", err)
      }
    } else if (tables.includes("document_uploads")) {
      try {
        const rows = await sql.query(`
          SELECT
            COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_documents,
            COUNT(CASE WHEN status = 'verified' THEN 1 END) as verified_documents,
            COUNT(CASE WHEN status = 'rejected' THEN 1 END) as rejected_documents
          FROM document_uploads
        `)
        const row = rows?.[0]
        if (row) {
          stats.pendingDocuments = Number(row.pending_documents)
          stats.verifiedDocuments = Number(row.verified_documents)
          stats.rejectedDocuments = Number(row.rejected_documents)
        }
      } catch (err) {
        console.error("Error querying document_uploads:", err)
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
    }, { status: 500 })
  }
}
