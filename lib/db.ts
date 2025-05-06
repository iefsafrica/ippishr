import { neon } from "@neondatabase/serverless"
import { drizzle } from "drizzle-orm/neon-http"

// Create a single neon client for reuse
export const sql = neon(process.env.DATABASE_URL!)

// Create a drizzle client for ORM operations (if needed)
export const db = drizzle(sql)

// Function to check database connection
export async function checkDatabaseConnection() {
  try {
    const result = await sql`SELECT 1 as connected`
    return { connected: result[0]?.connected === 1 }
  } catch (error) {
    console.error("Database connection error:", error)
    return { connected: false, error: error instanceof Error ? error.message : String(error) }
  }
}

// Helper function for transactions
export async function withTransaction<T>(callback: (tx: any) => Promise<T>): Promise<T> {
  try {
    // Start transaction
    await sql`BEGIN`

    // Execute callback with transaction
    const result = await callback(sql)

    // Commit transaction
    await sql`COMMIT`

    return result
  } catch (error) {
    // Rollback transaction on error
    await sql`ROLLBACK`
    throw error
  }
}
