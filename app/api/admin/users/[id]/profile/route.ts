import { NextResponse } from "next/server"
import { pool } from "@/lib/db-connection"
import { withAuth } from "@/middleware/auth-middleware"

// GET handler to fetch a user's profile
async function getHandler(request: Request, user: any, { params }: { params: { id: string } }) {
  try {
    // Check if the user is requesting their own profile or has admin privileges
    if (user.id !== Number.parseInt(params.id) && user.role !== "superadmin" && user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
    }

    const result = await pool.query(
      `SELECT id, username, email, full_name, role, is_active, last_login, created_at, updated_at 
       FROM admin_users 
       WHERE id = $1`,
      [params.id],
    )

    if (result.rows.length === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      user: result.rows[0],
    })
  } catch (error) {
    console.error("Error fetching user profile:", error)
    return NextResponse.json({ error: "An error occurred while fetching the user profile" }, { status: 500 })
  }
}

// PUT handler to update a user's profile
async function putHandler(request: Request, user: any, { params }: { params: { id: string } }) {
  try {
    // Check if the user is updating their own profile or has admin privileges
    if (user.id !== Number.parseInt(params.id) && user.role !== "superadmin" && user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
    }

    const data = await request.json()
    const { email, fullName } = data

    // Validate input
    if (!email || !fullName) {
      return NextResponse.json({ error: "Email and full name are required" }, { status: 400 })
    }

    // Update the user profile
    const result = await pool.query(
      `UPDATE admin_users 
       SET email = $1, full_name = $2, updated_at = NOW() 
       WHERE id = $3 
       RETURNING id, username, email, full_name, role, is_active, last_login, created_at, updated_at`,
      [email, fullName, params.id],
    )

    if (result.rows.length === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      user: result.rows[0],
    })
  } catch (error) {
    console.error("Error updating user profile:", error)
    return NextResponse.json({ error: "An error occurred while updating the user profile" }, { status: 500 })
  }
}

export const GET = withAuth(getHandler)
export const PUT = withAuth(putHandler)
