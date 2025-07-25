import { NextResponse } from "next/server"
import { pool } from "@/lib/db-connection"
import { comparePassword } from "@/lib/password-utils"
import jwt from "jsonwebtoken"

const JWT_SECRET = process.env.JWT_SECRET || ""

if (!JWT_SECRET) {
  console.error("WARNING: JWT_SECRET environment variable is not set")
}

export async function POST(request: Request) {
  try {
    const { username, password } = await request.json()

    // Validate input
    if (!username || !password) {
      return NextResponse.json({ error: "Username and password are required" }, { status: 400 })
    }

    // Query the database for the user
    const result = await pool.query("SELECT * FROM admin_users WHERE username = $1", [username])

    const user = result.rows[0]

    // Check if user exists
    if (!user) {
      return NextResponse.json({ error: "Invalid username or password" }, { status: 401 })
    }

    // Compare passwords using our utility function
    const passwordMatch = await comparePassword(password, user.password_hash)

    if (!passwordMatch) {
      return NextResponse.json({ error: "Invalid username or password" }, { status: 401 })
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        id: user.id,
        username: user.username,
        role: user.role,
      },
      JWT_SECRET,
      { expiresIn: "8h" },
    )

    // Update last login time
    await pool.query("UPDATE admin_users SET last_login = CURRENT_TIMESTAMP WHERE id = $1", [user.id])

    // Log the login activity
    try {
      await pool.query("INSERT INTO activities (user_id, action_type, description) VALUES ($1, $2, $3)", [
        user.id,
        "LOGIN",
        "Admin user logged in",
      ])
    } catch (error) {
      console.log("Could not log activity (table may not exist yet)")
    }

    // Return the token
    return NextResponse.json({
      success: true,
      token,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        email: user.email,
      },
    })
  } catch (error) {
    console.error("Login error:", error)
    return NextResponse.json({ error: "An error occurred during login" }, { status: 500 })
  }
}
