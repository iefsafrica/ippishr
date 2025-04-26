import { NextResponse } from "next/server"
import { pool } from "@/lib/db-connection"
import { hashPassword, comparePassword } from "@/lib/password-utils"
import { withRole } from "@/middleware/auth-middleware"

async function handler(request: Request, adminUser: any, { params }: { params: { id: string } }) {
  try {
    const { currentPassword, newPassword } = await request.json()
    const userId = Number.parseInt(params.id)

    // Validate input
    if (!newPassword) {
      return NextResponse.json({ error: "New password is required" }, { status: 400 })
    }

    // Check if the user exists
    const userResult = await pool.query("SELECT id, password_hash FROM admin_users WHERE id = $1", [userId])

    if (userResult.rowCount === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    const user = userResult.rows[0]

    // If changing own password, require current password
    if (adminUser.id === userId) {
      if (!currentPassword) {
        return NextResponse.json({ error: "Current password is required" }, { status: 400 })
      }

      // Verify current password
      const passwordMatch = await comparePassword(currentPassword, user.password_hash)

      if (!passwordMatch) {
        return NextResponse.json({ error: "Current password is incorrect" }, { status: 401 })
      }
    } else {
      // Only superadmins can change other users' passwords
      if (adminUser.role !== "superadmin") {
        return NextResponse.json({ error: "Insufficient permissions" }, { status: 403 })
      }
    }

    // Hash the new password
    const passwordHash = await hashPassword(newPassword)

    // Update the password
    await pool.query("UPDATE admin_users SET password_hash = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2", [
      passwordHash,
      userId,
    ])

    // Log the action
    await pool.query(
      "INSERT INTO activities (user_id, action_type, description, target_id, target_type) VALUES ($1, $2, $3, $4, $5)",
      [adminUser.id, "PASSWORD_CHANGE", `Changed password for user ID: ${userId}`, userId, "admin_user"],
    )

    return NextResponse.json({
      success: true,
      message: "Password updated successfully",
    })
  } catch (error) {
    console.error("Password update error:", error)
    return NextResponse.json({ error: "An error occurred while updating the password" }, { status: 500 })
  }
}

export const PUT = withRole(handler, ["admin", "superadmin"])
