import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { roles } from "@/lib/permissions-schema"
import { withPermission } from "@/lib/permissions"

// Get all roles
async function getRoles(req: Request) {
  try {
    const allRoles = await db.select().from(roles).orderBy(roles.name)
    return NextResponse.json({ roles: allRoles })
  } catch (error) {
    console.error("Error getting roles:", error)
    return NextResponse.json({ error: "Failed to get roles" }, { status: 500 })
  }
}

// Create a new role
async function createRole(req: Request) {
  try {
    const data = await req.json()
    const { name, description } = data

    if (!name) {
      return NextResponse.json({ error: "Role name is required" }, { status: 400 })
    }

    const result = await db
      .insert(roles)
      .values({
        name,
        description,
        isActive: true,
      })
      .returning()

    return NextResponse.json({ role: result[0] })
  } catch (error) {
    console.error("Error creating role:", error)
    return NextResponse.json({ error: "Failed to create role" }, { status: 500 })
  }
}

export const GET = withPermission(getRoles, "documents", "full_access")
export const POST = withPermission(createRole, "documents", "full_access")
