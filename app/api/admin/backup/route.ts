import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { backups, activities } from "@/lib/schema"
import { desc } from "drizzle-orm"

export async function GET() {
  try {
    const backupsList = await db.select().from(backups).orderBy(desc(backups.createdAt))

    return NextResponse.json({
      success: true,
      data: backupsList,
    })
  } catch (error) {
    console.error("Failed to fetch backups:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch backups" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()

    if (!body.type || !body.createdBy) {
      return NextResponse.json({ success: false, error: "Missing required fields" }, { status: 400 })
    }

    // Generate backup ID
    const backupId = `BKP${Date.now().toString().slice(-6)}${Math.floor(Math.random() * 1000)}`

    // In a real application, this would trigger a database backup process
    // For this demo, we'll simulate a successful backup

    // Insert backup record
    const result = await db
      .insert(backups)
      .values({
        backupId,
        name: body.name || `Backup ${new Date().toISOString().split("T")[0]}`,
        type: body.type,
        status: "completed",
        size: "250 MB", // Simulated size
        location: body.location || "local",
        createdBy: body.createdBy,
        metadata: body.metadata || {},
      })
      .returning()

    // Log activity
    await db.insert(activities).values({
      action: "backup",
      entityType: "database",
      entityId: backupId,
      description: `Created database backup: ${result[0].name}`,
      performedBy: body.createdBy,
    })

    return NextResponse.json({
      success: true,
      data: result[0],
      message: "Database backup created successfully",
    })
  } catch (error) {
    console.error("Failed to create backup:", error)
    return NextResponse.json({ success: false, error: "Failed to create backup" }, { status: 500 })
  }
}
