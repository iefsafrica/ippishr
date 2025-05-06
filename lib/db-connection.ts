import { neon } from "@neondatabase/serverless"

// Create a reusable SQL client
export const sql = neon(process.env.DATABASE_URL!)

export async function checkDatabaseConnection() {
  try {
    const result = await sql`SELECT 1 as connected`
    return { connected: result[0]?.connected === 1 }
  } catch (error) {
    console.error("Database connection error:", error)
    return { connected: false, error: error instanceof Error ? error.message : String(error) }
  }
}
