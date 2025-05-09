"use server"

import crypto from "crypto"
import { pool } from "./db-connection"

/**
 * Generates a secure random token
 */
export async function generateToken(length = 32): Promise<string> {
  return crypto.randomBytes(length).toString("hex")
}

/**
 * Stores a token in the database
 */
export async function storeToken(
  token: string,
  userId: number,
  purpose: string,
  expiresIn: number = 24 * 60 * 60 * 1000, // 24 hours in milliseconds
): Promise<boolean> {
  try {
    const expiresAt = new Date(Date.now() + expiresIn)

    await pool.query(
      `INSERT INTO tokens (token, user_id, purpose, expires_at) 
       VALUES ($1, $2, $3, $4)`,
      [token, userId, purpose, expiresAt],
    )

    return true
  } catch (error) {
    console.error("Failed to store token:", error)
    return false
  }
}

/**
 * Verifies a token
 */
export async function verifyToken(
  token: string,
  purpose: string,
): Promise<{
  valid: boolean
  userId?: number
}> {
  try {
    const result = await pool.query(
      `SELECT * FROM tokens 
       WHERE token = $1 AND purpose = $2 AND expires_at > NOW() AND used = FALSE`,
      [token, purpose],
    )

    if (result.rows.length === 0) {
      return { valid: false }
    }

    return {
      valid: true,
      userId: result.rows[0].user_id,
    }
  } catch (error) {
    console.error("Failed to verify token:", error)
    return { valid: false }
  }
}

/**
 * Marks a token as used
 */
export async function markTokenAsUsed(token: string): Promise<boolean> {
  try {
    await pool.query(
      `UPDATE tokens 
       SET used = TRUE, used_at = NOW() 
       WHERE token = $1`,
      [token],
    )

    return true
  } catch (error) {
    console.error("Failed to mark token as used:", error)
    return false
  }
}

/**
 * Deletes expired tokens
 */
export async function deleteExpiredTokens(): Promise<number> {
  try {
    const result = await pool.query(
      `DELETE FROM tokens 
       WHERE expires_at < NOW() 
       RETURNING id`,
    )

    return result.rows.length
  } catch (error) {
    console.error("Failed to delete expired tokens:", error)
    return 0
  }
}
