import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { activities } from "@/lib/schema"
import { desc, like, and, sql, eq } from "drizzle-orm"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const search = searchParams.get("search") || ""
    const action = searchParams.get("action") || "all"
    const entityType = searchParams.get("entityType") || "all"
    const startDate = searchParams.get("startDate") || null
    const endDate = searchParams.get("endDate") || null
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "20")
    const offset = (page - 1) * limit

    // Build query conditions
    let conditions = sql`1=1`

    if (search) {
      conditions = and(conditions, like(activities.description, `%${search}%`))
    }

    if (action !== "all") {
      conditions = and(conditions, eq(activities.action, action))
    }

    if (entityType !== "all") {
      conditions = and(conditions, eq(activities.entityType, entityType))
    }

    if (startDate) {
      const startDateObj = new Date(startDate)
      conditions = and(conditions, sql`${activities.performedAt} >= ${startDateObj.toISOString()}`)
    }

    if (endDate) {
      const endDateObj = new Date(endDate)
      conditions = and(conditions, sql`${activities.performedAt} <= ${endDateObj.toISOString()}`)
    }

    // Get activities with pagination
    const activitiesResult = await db
      .select()
      .from(activities)
      .where(conditions)
      .orderBy(desc(activities.performedAt))
      .limit(limit)
      .offset(offset)

    // Get total count for pagination
    const countResult = await db.select({ count: sql<number>`count(*)` }).from(activities).where(conditions)

    const totalCount = countResult[0].count || 0
    const totalPages = Math.ceil(totalCount / limit)

    return NextResponse.json({
      success: true,
      data: activitiesResult,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages,
      },
    })
  } catch (error) {
    console.error("Failed to fetch activities:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch activities" }, { status: 500 })
  }
}
