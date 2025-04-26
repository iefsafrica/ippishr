import { NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function GET() {
  try {
    // Get total employees count
    const employeesResult = await db.execute(`
      SELECT COUNT(*) as total FROM employees WHERE status != 'deleted'
    `)

    // Get active employees count
    const activeEmployeesResult = await db.execute(`
      SELECT COUNT(*) as active FROM employees WHERE status = 'active'
    `)

    // Get pending registrations count
    const pendingResult = await db.execute(`
      SELECT COUNT(*) as pending FROM registrations WHERE status = 'pending_approval'
    `)

    // Get document verifications count
    const documentsResult = await db.execute(`
      SELECT COUNT(*) as pending FROM document_uploads 
      WHERE EXISTS (
        SELECT 1 FROM registrations 
        WHERE registrations.registration_id = document_uploads.registration_id 
        AND registrations.status = 'pending_approval'
      )
    `)

    // Get employees by status
    const statusResult = await db.execute(`
      SELECT 
        SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as active,
        SUM(CASE WHEN status = 'inactive' THEN 1 ELSE 0 END) as inactive,
        COUNT(*) as total
      FROM employees
      WHERE status != 'deleted'
    `)

    // Get recent activities
    const activitiesResult = await db.execute(`
      SELECT action, performed_by, performed_at, details
      FROM registration_history
      ORDER BY performed_at DESC
      LIMIT 5
    `)

    // Format the activities
    const activities = activitiesResult.rows.map((row) => ({
      action: row.action,
      user: row.performed_by || "System",
      time: new Date(row.performed_at).toISOString(),
      description: row.details,
    }))

    // Format the status data
    const statusData = statusResult.rows[0]
    const employeesByStatus = [
      { status: "Active", count: Number.parseInt(statusData.active) || 0 },
      { status: "Inactive", count: Number.parseInt(statusData.inactive) || 0 },
      { status: "Pending", count: Number.parseInt(pendingResult.rows[0].pending) || 0 },
    ]

    return NextResponse.json({
      success: true,
      data: {
        totalEmployees: Number.parseInt(employeesResult.rows[0].total) || 0,
        activeEmployees: Number.parseInt(activeEmployeesResult.rows[0].active) || 0,
        pendingRegistrations: Number.parseInt(pendingResult.rows[0].pending) || 0,
        documentVerifications: Number.parseInt(documentsResult.rows[0].pending) || 0,
        employeesByStatus,
        recentActivity: activities,
      },
    })
  } catch (error) {
    console.error("Dashboard stats error:", error)
    return NextResponse.json(
      {
        error: "Failed to fetch dashboard statistics",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
