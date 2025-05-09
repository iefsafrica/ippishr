import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { userRoles } from "@/lib/permissions-schema"
import { eq } from "drizzle-orm"
import { withPermission } from "@/lib/permissions"

// Get roles for a user
async function getUserRoles(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const userId = searchParams.get("userId")

    if (!userId) {
      return NextResponse.json({ error: "User ID is required" }, { status: 400 })
    }

    const id = Number.parseInt(userId)

    if (isNaN(id)) {
      return NextResponse.json({ error: "Invalid user ID" }, { status: 400 })
    }

    const roles = await db.select().from(userRoles).where(eq(userRoles.userId, id))

    return NextResponse.json({ roles })
  } catch (error) {
    console.error("Error getting user roles:", error)
    return NextResponse.json({ error: "Failed to get user roles" }, { status: 500 })
  }
}

// Set roles for a user
async function setUserRoles(req: Request) {
  try {
    const data = await req.json()
    const { userId, roleIds } = data

    if (!userId || !roleIds || !Array.isArray(roleIds)) {
      return NextResponse.json({ error: "User ID and role IDs array are required" }, { status: 400 })
    }

    const id = Number.parseInt(userId)

    if (isNaN(id)) {
      return NextResponse.json({ error: "Invalid user ID" }, { status: 400 })
    }

    // Start a transaction
    await db.transaction(async (tx) => {
      // Delete existing roles for this user
      await tx.delete(userRoles).where(eq(userRoles.userId, id))

      // Insert new roles
      for (const roleId of roleIds) {
        const rid = Number.parseInt(roleId)

        if (isNaN(rid)) {
          throw new Error(`Invalid role ID: ${roleId}`)
        }

        await tx.insert(userRoles).values({
          userId: id,
          roleId: rid,
        })
      }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error setting user roles:", error)
    return NextResponse.json({ error: "Failed to set user roles" }, { status: 500 })
  }
}

export const GET = withPermission(getUserRoles, "documents", "view_only")
export const POST = withPermission(setUserRoles, "documents", "full_access")
