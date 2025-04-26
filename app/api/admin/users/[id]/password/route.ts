import { NextResponse } from "next/server"
import { pool } from "@/lib/db-connection"
import { withAuth } from "@/middleware/auth-middleware"
import bcrypt from "bcryptjs"

async function handler(request: Request, user: any, { params }: { params: { id: string } }) {
  // Only allow users to change their own password unless they are an admin
  if (user.id !== Number.parseInt(params.id) && user.role !== "superadmin" && user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
  }

  try {
    const { currentPassword, newPassword } = await request.json()

    // Validate input
    if (!currentPassword || !newPassword) {
      return NextResponse.json({ error: "Current password and new password are required" }, { status: 400 })
    }

    if (newPassword.length < 8) {
      return NextResponse.json({ error: "New password must be at least 8 characters long" }, { status: 400 })
    }

    // Get the current password hash from the database
    const userResult = await pool.query("SELECT password_hash FROM admin_users WHERE id = $1", [params.id])

    if (userResult.rows.length === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    const storedHash = userResult.rows[0].password_hash

    // Verify the current password
    const isPasswordValid = await bcrypt.compare(currentPassword, storedHash)
    if (!isPasswordValid) {
      return NextResponse.json({ error: "Current password is incorrect" }, { status: 400 })
    }

    // Hash the new password
    const saltRounds = 10
    const newPasswordHash = await bcrypt.hash(newPassword, saltRounds)

    // Update the password in the database
    await pool.query("UPDATE admin_users SET password_hash = $1, updated_at = NOW() WHERE id = $2", [
      newPasswordHash,
      params.id,
    ])

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error changing password:", error)
    return NextResponse.json({ error: "An error occurred while changing the password" }, { status: 500 })
  }
}

export const PUT = withAuth(handler)
