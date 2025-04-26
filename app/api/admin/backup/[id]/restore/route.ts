import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { backups, activities } from "@/lib/schema"
import { eq } from "drizzle-orm"

export async function POST(request: Request, { params }: { params: { id: string } }) {
  try {
    const { id } = params
    const body = await request.json()

    if (!body.performedBy) {
      return NextResponse.json({ success: false, error: "Missing required fields" }, { status: 400 })
    }

    // Get backup details
    const backupResult = await db.select().from(backups).where(eq(backups.backupId, id))

    if (backupResult.length === 0) {
      return NextResponse.json({ success: false, error: "Backup not found" }, { status: 404 })
    }

    const backup = backupResult[0]

    // In a real application, this would trigger a database restore process
    // For this demo, we'll simulate a successful restore

    // Log activity
    await db.insert(activities).values({
      action: "restore",
      entityType: "database",
      entityId: id,
      description: `Restored database from backup: ${backup.name}`,
      performedBy: body.performedBy,
    })

    return NextResponse.json({
      success: true,
      message: "Database restored successfully",
    })
  } catch (error) {
    console.error("Failed to restore database:", error)
    return NextResponse.json({ success: false, error: "Failed to restore database" }, { status: 500 })
  }
}
