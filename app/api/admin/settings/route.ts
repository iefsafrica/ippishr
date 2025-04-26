import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { settings, activities } from "@/lib/schema"
import { eq } from "drizzle-orm"

export async function GET() {
  try {
    const settingsResult = await db.select().from(settings)

    // Convert to key-value object for easier consumption
    const settingsObject = settingsResult.reduce((acc, setting) => {
      acc[setting.key] = {
        value: setting.value,
        description: setting.description,
        updatedAt: setting.updatedAt,
        updatedBy: setting.updatedBy,
      }
      return acc
    }, {})

    return NextResponse.json({
      success: true,
      data: settingsObject,
    })
  } catch (error) {
    console.error("Failed to fetch settings:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch settings" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()

    if (!body.key || !body.value || !body.updatedBy) {
      return NextResponse.json({ success: false, error: "Missing required fields" }, { status: 400 })
    }

    // Check if setting exists
    const existingSetting = await db.select().from(settings).where(eq(settings.key, body.key))

    let result

    if (existingSetting.length > 0) {
      // Update existing setting
      result = await db
        .update(settings)
        .set({
          value: body.value,
          description: body.description,
          updatedBy: body.updatedBy,
          updatedAt: new Date(),
        })
        .where(eq(settings.key, body.key))
        .returning()
    } else {
      // Insert new setting
      result = await db
        .insert(settings)
        .values({
          key: body.key,
          value: body.value,
          description: body.description,
          updatedBy: body.updatedBy,
        })
        .returning()
    }

    // Log activity
    await db.insert(activities).values({
      action: existingSetting.length > 0 ? "updated" : "created",
      entityType: "setting",
      entityId: body.key,
      description: `${existingSetting.length > 0 ? "Updated" : "Created"} setting: ${body.key}`,
      performedBy: body.updatedBy,
    })

    return NextResponse.json({
      success: true,
      data: result[0],
    })
  } catch (error) {
    console.error("Failed to update setting:", error)
    return NextResponse.json({ success: false, error: "Failed to update setting" }, { status: 500 })
  }
}
