import { NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const reportType = searchParams.get("type") || "overview"
    const startDate = searchParams.get("startDate") || null
    const endDate = searchParams.get("endDate") || null
    const department = searchParams.get("department") || "all"

    let result

    // Date filter for queries
    const dateFilter = startDate && endDate ? `AND created_at BETWEEN '${startDate}' AND '${endDate}'` : ""

    // Department filter for queries
    const deptFilter = department !== "all" ? `AND department = '${department}'` : ""

    switch (reportType) {
      case "overview":
        // Get overview statistics
        const [
          totalEmployeesResult,
          activeEmployeesResult,
          pendingRegistrationsResult,
          approvalRateResult,
          departmentDistributionResult,
        ] = await Promise.all([
          db.execute(`SELECT COUNT(*) as count FROM employees WHERE status != 'deleted'`),
          db.execute(`SELECT COUNT(*) as count FROM employees WHERE status = 'active'`),
          db.execute(`SELECT COUNT(*) as count FROM registrations WHERE status = 'pending_approval'`),
          db.execute(`
            SELECT 
              COUNT(*) as total,
              SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) as approved
            FROM registrations
            WHERE status IN ('approved', 'rejected')
            ${dateFilter}
          `),
          db.execute(`
            SELECT 
              department,
              COUNT(*) as count
            FROM employees
            WHERE status = 'active'
            GROUP BY department
            ORDER BY count DESC
          `),
        ])

        const approvalRate =
          approvalRateResult.rows[0].total > 0
            ? (approvalRateResult.rows[0].approved / approvalRateResult.rows[0].total) * 100
            : 0

        result = {
          totalEmployees: Number.parseInt(totalEmployeesResult.rows[0].count),
          activeEmployees: Number.parseInt(activeEmployeesResult.rows[0].count),
          pendingRegistrations: Number.parseInt(pendingRegistrationsResult.rows[0].count),
          approvalRate: Math.round(approvalRate * 100) / 100,
          departmentDistribution: departmentDistributionResult.rows.map((row) => ({
            department: row.department,
            count: Number.parseInt(row.count),
          })),
        }
        break

      case "registrations":
        // Get registration statistics
        const registrationsResult = await db.execute(`
          SELECT 
            DATE_TRUNC('month', created_at) as month,
            COUNT(*) as count,
            SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) as approved,
            SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) as rejected,
            SUM(CASE WHEN status = 'pending_approval' THEN 1 ELSE 0 END) as pending
          FROM registrations
          WHERE 1=1 ${dateFilter}
          GROUP BY DATE_TRUNC('month', created_at)
          ORDER BY month
        `)

        result = {
          registrations: registrationsResult.rows.map((row) => ({
            month: new Date(row.month).toISOString().split("T")[0].substring(0, 7),
            count: Number.parseInt(row.count),
            approved: Number.parseInt(row.approved),
            rejected: Number.parseInt(row.rejected),
            pending: Number.parseInt(row.pending),
          })),
        }
        break

      case "departments":
        // Get department statistics
        const departmentsResult = await db.execute(`
          SELECT 
            e.department,
            COUNT(*) as total,
            SUM(CASE WHEN e.status = 'active' THEN 1 ELSE 0 END) as active,
            SUM(CASE WHEN e.status = 'inactive' THEN 1 ELSE 0 END) as inactive
          FROM employees e
          WHERE e.status != 'deleted' ${deptFilter}
          GROUP BY e.department
          ORDER BY total DESC
        `)

        result = {
          departments: departmentsResult.rows.map((row) => ({
            department: row.department,
            total: Number.parseInt(row.total),
            active: Number.parseInt(row.active),
            inactive: Number.parseInt(row.inactive),
          })),
        }
        break

      case "documents":
        // Get document statistics
        const documentsResult = await db.execute(`
          SELECT 
            COUNT(*) as total,
            SUM(CASE WHEN v.status = 'verified' THEN 1 ELSE 0 END) as verified,
            SUM(CASE WHEN v.status = 'rejected' THEN 1 ELSE 0 END) as rejected,
            SUM(CASE WHEN v.status IS NULL THEN 1 ELSE 0 END) as pending
          FROM document_uploads d
          LEFT JOIN document_verifications v ON d.id = v.document_id
          WHERE 1=1 ${dateFilter}
        `)

        result = {
          documents: {
            total: Number.parseInt(documentsResult.rows[0].total),
            verified: Number.parseInt(documentsResult.rows[0].verified),
            rejected: Number.parseInt(documentsResult.rows[0].rejected),
            pending: Number.parseInt(documentsResult.rows[0].pending),
          },
        }
        break

      default:
        return NextResponse.json(
          {
            error: "Invalid report type",
          },
          { status: 400 },
        )
    }

    return NextResponse.json({
      success: true,
      data: result,
    })
  } catch (error) {
    console.error("Reports error:", error)
    return NextResponse.json(
      {
        error: "Failed to generate report",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
