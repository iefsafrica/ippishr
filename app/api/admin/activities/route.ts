import { NextResponse } from "next/server"
import { db } from "@/lib/db"

export async function GET() {
  try {
    // Get recent activities from the database
    const activitiesResult = await db.execute(`
      SELECT action, performed_by, performed_at, details
      FROM registration_history
      ORDER BY performed_at DESC
      LIMIT 10
    `)

    // Format the activities
    const activities = activitiesResult.rows.map((row) => {
      // Calculate relative time
      const activityTime = new Date(row.performed_at).getTime()
      const now = Date.now()
      const diffInMinutes = Math.floor((now - activityTime) / (1000 * 60))

      let timeString
      if (diffInMinutes < 1) {
        timeString = "just now"
      } else if (diffInMinutes < 60) {
        timeString = `${diffInMinutes} minute${diffInMinutes === 1 ? "" : "s"} ago`
      } else if (diffInMinutes < 1440) {
        const hours = Math.floor(diffInMinutes / 60)
        timeString = `${hours} hour${hours === 1 ? "" : "s"} ago`
      } else {
        const days = Math.floor(diffInMinutes / 1440)
        timeString = `${days} day${days === 1 ? "" : "s"} ago`
      }

      return {
        action: row.action,
        user: row.performed_by || "System",
        time: timeString,
        description: row.details,
      }
    })

    return NextResponse.json({
      success: true,
      data: activities,
    })
  } catch (error) {
    console.error("Activities error:", error)
    return NextResponse.json(
      {
        error: "Failed to fetch activities",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
