import { NextResponse } from "next/server"
import { pool } from "@/lib/db-connection"
import { hashPassword } from "@/lib/password-utils"

export async function POST(request: Request) {
  try {
    const { username, email, password, role } = await request.json()

    // Validate input
    if (!username || !email || !password) {
      return NextResponse.json({ error: "Username, email, and password are required" }, { status: 400 })
    }

    // Check if username or email already exists
    const existingUserResult = await pool.query("SELECT id FROM admin_users WHERE username = $1 OR email = $2", [
      username,
      email,
    ])

    if (existingUserResult.rowCount > 0) {
      return NextResponse.json({ error: "Username or email already exists" }, { status: 400 })
    }

    // Hash the password
    const passwordHash = await hashPassword(password)

    // Insert the new user
    const result = await pool.query(
      `INSERT INTO admin_users (username, email, password_hash, role, created_at, updated_at)
       VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
       RETURNING id, username, email, role`,
      [username, email, passwordHash, role || "user"],
    )

    const newUser = result.rows[0]

    return NextResponse.json({
      success: true,
      message: "User created successfully",
      user: {
        id: newUser.id,
        username: newUser.username,
        email: newUser.email,
        role: newUser.role,
      },
    })
  } catch (error) {
    console.error("Error creating user:", error)
    return NextResponse.json({ error: "Failed to create user" }, { status: 500 })
  }
}
