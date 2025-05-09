import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { moduleSettings } from "@/lib/permissions-schema"
import { eq } from "drizzle-orm"
import { withPermission } from "@/lib/permissions"

// Get settings for a module
async function getModuleSettings(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const module = searchParams.get("module")

    if (!module) {
      // Get all module settings
      const allSettings = await db.select().from(moduleSettings)
      return NextResponse.json({ settings: allSettings })
    }

    // Get settings for a specific module
    const settings = await db.select().from(moduleSettings).where(eq(moduleSettings.module, module))

    if (settings.length === 0) {
      return NextResponse.json({ error: "Module settings not found" }, { status: 404 })
    }

    return NextResponse.json({ settings: settings[0] })
  } catch (error) {
    console.error("Error getting module settings:", error)
    return NextResponse.json({ error: "Failed to get module settings" }, { status: 500 })
  }
}

// Update module settings
async function updateModuleSettings(req: Request) {
  try {
    const data = await req.json()
    const { module, requiresApproval, defaultWorkflowId } = data

    if (!module) {
      return NextResponse.json({ error: "Module is required" }, { status: 400 })
    }

    // Check if settings exist for this module
    const existingSettings = await db.select().from(moduleSettings).where(eq(moduleSettings.module, module))

    if (existingSettings.length === 0) {
      // Create new settings
      const result = await db
        .insert(moduleSettings)
        .values({
          module,
          requiresApproval: requiresApproval !== undefined ? requiresApproval : false,
          defaultWorkflowId: defaultWorkflowId || null,
        })
        .returning()

      return NextResponse.json({ settings: result[0] })
    } else {
      // Update existing settings
      const result = await db
        .update(moduleSettings)
        .set({
          requiresApproval: requiresApproval !== undefined ? requiresApproval : false,
          defaultWorkflowId: defaultWorkflowId || null,
          updatedAt: new Date(),
        })
        .where(eq(moduleSettings.module, module))
        .returning()

      return NextResponse.json({ settings: result[0] })
    }
  } catch (error) {
    console.error("Error updating module settings:", error)
    return NextResponse.json({ error: "Failed to update module settings" }, { status: 500 })
  }
}

export const GET = withPermission(getModuleSettings, "documents", "view_only")
export const POST = withPermission(updateModuleSettings, "documents", "full_access")
