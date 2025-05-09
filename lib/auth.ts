"use server"

import { pool } from "./db-connection"
import { comparePassword } from "./password-utils"
import jwt from "jsonwebtoken"

/**
 * Authenticates a user
 */
export async function authenticateUser(
  username: string,
  password: string,
): Promise<{
  success: boolean
  token?: string
  user?: any
  error?: string
}> {
  try {
    // Query the database for the user
    const result = await pool.query("SELECT * FROM admin_users WHERE username = $1", [username])

    const user = result.rows[0]

    // Check if user exists
    if (!user) {
      return {
        success: false,
        error: "Invalid username or password",
      }
    }

    // Compare passwords
    const passwordMatch = await comparePassword(password, user.password_hash)

    if (!passwordMatch) {
      return {
        success: false,
        error: "Invalid username or password",
      }
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        id: user.id,
        username: user.username,
        role: user.role,
      },
      process.env.JWT_SECRET || "fallback-secret",
      { expiresIn: "8h" },
    )

    // Update last login time
    await pool.query("UPDATE admin_users SET last_login = CURRENT_TIMESTAMP WHERE id = $1", [user.id])

    // Log the login activity
    try {
      await pool.query(
        `INSERT INTO activities (user_id, action_type, description) 
         VALUES ($1, $2, $3)`,
        [user.id, "LOGIN", "Admin user logged in"],
      )
    } catch (error) {
      console.log("Could not log activity (table may not exist yet)")
    }

    return {
      success: true,
      token,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        email: user.email,
      },
    }
  } catch (error) {
    console.error("Authentication error:", error)
    return {
      success: false,
      error: "An error occurred during authentication",
    }
  }
}

/**
 * Simple login function for compatibility
 */
export async function login(username: string, password: string): Promise<boolean> {
  // Simulate authentication
  await new Promise((resolve) => setTimeout(resolve, 1000))

  if (username === "admin" && password === "admin123") {
    return true
  } else {
    return false
  }
}

/**
 * Verifies a JWT token
 */
export async function verifyToken(token: string): Promise<{
  valid: boolean
  user?: any
  error?: string
}> {
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "fallback-secret")

    // Get the user from the database
    const result = await pool.query("SELECT * FROM admin_users WHERE id = $1", [(decoded as any).id])

    const user = result.rows[0]

    if (!user) {
      return {
        valid: false,
        error: "User not found",
      }
    }

    return {
      valid: true,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        email: user.email,
      },
    }
  } catch (error) {
    console.error("Token verification error:", error)
    return {
      valid: false,
      error: "Invalid or expired token",
    }
  }
}

/**
 * Logs out a user
 */
export async function logoutUser(userId: number): Promise<boolean> {
  try {
    // Log the logout activity
    await pool.query(
      `INSERT INTO activities (user_id, action_type, description) 
       VALUES ($1, $2, $3)`,
      [userId, "LOGOUT", "Admin user logged out"],
    )

    return true
  } catch (error) {
    console.error("Logout error:", error)
    return false
  }
}
