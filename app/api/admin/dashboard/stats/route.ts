import { NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function GET() {
  try {
    // Get total employees count
    const employeesResult = await db.query(`
      SELECT COUNT(*) as total FROM employees WHERE status != 'deleted'
    `)

    // Get active employees count
    const activeEmployeesResult = await db.query(`
      SELECT COUNT(*) as active FROM employees WHERE status = 'active'
    `)

    // Get pending registrations count
    const pendingResult = await db.query(`
      SELECT COUNT(*) as pending FROM registrations WHERE status = 'pending_approval'
    `)

    // Get document verifications count
    const documentsResult = await db.query(`
      SELECT COUNT(*) as pending FROM document_uploads 
      WHERE verification_status = 'pending'
    `)

    // Get employees by status
    const statusResult = await db.query(`
      SELECT 
        SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as active,
        SUM(CASE WHEN status = 'inactive' THEN 1 ELSE 0 END) as inactive,
        COUNT(*) as total
      FROM employees
      WHERE status != 'deleted'
    `)

    // Get recent activities
    const activitiesResult = await db.query(`
      SELECT action, performed_by, performed_at, details
      FROM registration_history
      ORDER BY performed_at DESC
      LIMIT 5
    `)

    // Format the activities
    const activities = activitiesResult.rows.map((row) => ({
      action: row.action,
      user: row.performed_by || "System",
      time: formatRelativeTime(new Date(row.performed_at)),
      description: row.details,
    }))

    // Format the status data
    const statusData = statusResult.rows[0]
    const employeesByStatus = [
      { status: "Active", count: Number.parseInt(statusData?.active || "0") },
      { status: "Inactive", count: Number.parseInt(statusData?.inactive || "0") },
      { status: "Pending", count: Number.parseInt(pendingResult.rows[0]?.pending || "0") },
    ]

    return NextResponse.json({
      success: true,
      data: {
        totalEmployees: Number.parseInt(employeesResult.rows[0]?.total || "0"),
        activeEmployees: Number.parseInt(activeEmployeesResult.rows[0]?.active || "0"),
        pendingRegistrations: Number.parseInt(pendingResult.rows[0]?.pending || "0"),
        documentVerifications: Number.parseInt(documentsResult.rows[0]?.pending || "0"),
        employeesByStatus,
        recentActivity: activities,
      },
    })
  } catch (error) {
    console.error("Dashboard stats error:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch dashboard statistics",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}

// Helper function to format relative time
function formatRelativeTime(date: Date): string {
  const now = new Date()
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)

  if (diffInSeconds < 60) {
    return `${diffInSeconds} seconds ago`
  }

  const diffInMinutes = Math.floor(diffInSeconds / 60)
  if (diffInMinutes < 60) {
    return `${diffInMinutes} minute${diffInMinutes !== 1 ? "s" : ""} ago`
  }

  const diffInHours = Math.floor(diffInMinutes / 60)
  if (diffInHours < 24) {
    return `${diffInHours} hour${diffInHours !== 1 ? "s" : ""} ago`
  }

  const diffInDays = Math.floor(diffInHours / 24)
  if (diffInDays < 30) {
    return `${diffInDays} day${diffInDays !== 1 ? "s" : ""} ago`
  }

  const diffInMonths = Math.floor(diffInDays / 30)
  return `${diffInMonths} month${diffInMonths !== 1 ? "s" : ""} ago`
}
