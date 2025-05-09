import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { roles } from "@/lib/permissions-schema"
import { eq } from "drizzle-orm"
import { withPermission } from "@/lib/permissions"

// Get a role by ID
async function getRole(req: Request, { params }: { params: { id: string } }) {
  try {
    const id = Number.parseInt(params.id)

    if (isNaN(id)) {
      return NextResponse.json({ error: "Invalid role ID" }, { status: 400 })
    }

    const role = await db.select().from(roles).where(eq(roles.id, id))

    if (role.length === 0) {
      return NextResponse.json({ error: "Role not found" }, { status: 404 })
    }

    return NextResponse.json({ role: role[0] })
  } catch (error) {
    console.error("Error getting role:", error)
    return NextResponse.json({ error: "Failed to get role" }, { status: 500 })
  }
}

// Update a role
async function updateRole(req: Request, { params }: { params: { id: string } }) {
  try {
    const id = Number.parseInt(params.id)

    if (isNaN(id)) {
      return NextResponse.json({ error: "Invalid role ID" }, { status: 400 })
    }

    const data = await req.json()
    const { name, description, isActive } = data

    if (!name) {
      return NextResponse.json({ error: "Role name is required" }, { status: 400 })
    }

    const result = await db
      .update(roles)
      .set({
        name,
        description,
        isActive: isActive !== undefined ? isActive : true,
        updatedAt: new Date(),
      })
      .where(eq(roles.id, id))
      .returning()

    if (result.length === 0) {
      return NextResponse.json({ error: "Role not found" }, { status: 404 })
    }

    return NextResponse.json({ role: result[0] })
  } catch (error) {
    console.error("Error updating role:", error)
    return NextResponse.json({ error: "Failed to update role" }, { status: 500 })
  }
}

// Delete a role
async function deleteRole(req: Request, { params }: { params: { id: string } }) {
  try {
    const id = Number.parseInt(params.id)

    if (isNaN(id)) {
      return NextResponse.json({ error: "Invalid role ID" }, { status: 400 })
    }

    const result = await db.delete(roles).where(eq(roles.id, id)).returning()

    if (result.length === 0) {
      return NextResponse.json({ error: "Role not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting role:", error)
    return NextResponse.json({ error: "Failed to delete role" }, { status: 500 })
  }
}

export const GET = withPermission(getRole, "documents", "view_only")
export const PUT = withPermission(updateRole, "documents", "full_access")
export const DELETE = withPermission(deleteRole, "documents", "full_access")
