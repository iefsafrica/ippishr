import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { rolePermissions } from "@/lib/permissions-schema"
import { eq } from "drizzle-orm"
import { withPermission } from "@/lib/permissions"

// Get permissions for a role
async function getRolePermissions(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const roleId = searchParams.get("roleId")

    if (!roleId) {
      return NextResponse.json({ error: "Role ID is required" }, { status: 400 })
    }

    const id = Number.parseInt(roleId)

    if (isNaN(id)) {
      return NextResponse.json({ error: "Invalid role ID" }, { status: 400 })
    }

    const permissions = await db.select().from(rolePermissions).where(eq(rolePermissions.roleId, id))

    return NextResponse.json({ permissions })
  } catch (error) {
    console.error("Error getting role permissions:", error)
    return NextResponse.json({ error: "Failed to get role permissions" }, { status: 500 })
  }
}

// Set permissions for a role
async function setRolePermissions(req: Request) {
  try {
    const data = await req.json()
    const { roleId, permissions } = data

    if (!roleId || !permissions || !Array.isArray(permissions)) {
      return NextResponse.json({ error: "Role ID and permissions array are required" }, { status: 400 })
    }

    const id = Number.parseInt(roleId)

    if (isNaN(id)) {
      return NextResponse.json({ error: "Invalid role ID" }, { status: 400 })
    }

    // Start a transaction
    await db.transaction(async (tx) => {
      // Delete existing permissions for this role
      await tx.delete(rolePermissions).where(eq(rolePermissions.roleId, id))

      // Insert new permissions
      for (const perm of permissions) {
        const { module, permissionLevel } = perm

        if (!module || !permissionLevel) {
          throw new Error("Module and permission level are required for each permission")
        }

        await tx.insert(rolePermissions).values({
          roleId: id,
          module,
          permissionLevel,
        })
      }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error setting role permissions:", error)
    return NextResponse.json({ error: "Failed to set role permissions" }, { status: 500 })
  }
}

export const GET = withPermission(getRolePermissions, "documents", "view_only")
export const POST = withPermission(setRolePermissions, "documents", "full_access")
