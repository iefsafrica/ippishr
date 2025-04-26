import { NextResponse } from "next/server"
import { pool } from "@/lib/db-connection"
import { withAuth } from "@/middleware/auth-middleware"

async function handler(request: Request, user: any) {
  try {
    // Get the user's full profile from the database
    const result = await pool.query(
      "SELECT id, username, email, role, created_at, last_login FROM admin_users WHERE id = $1",
      [user.id],
    )

    const userProfile = result.rows[0]

    if (!userProfile) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      user: userProfile,
    })
  } catch (error) {
    console.error("Profile fetch error:", error)
    return NextResponse.json({ error: "An error occurred while fetching profile" }, { status: 500 })
  }
}

export const GET = withAuth(handler)
