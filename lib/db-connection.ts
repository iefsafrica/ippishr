/**
 * Database connection and utility functions
 *
 * This is a simplified example. In a real application, you would use:
 * - A proper ORM like Prisma or TypeORM
 * - Connection pooling
 * - Proper error handling and transactions
 */

import { Pool } from "pg"

// Database connection configuration
const connectionString = process.env.DATABASE_URL

if (!connectionString) {
  throw new Error("DATABASE_URL environment variable is not set")
}

// Create a connection pool
const pool = new Pool({
  connectionString,
  ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : false,
})

// Test the connection
pool.query("SELECT NOW()", (err, res) => {
  if (err) {
    console.error("Error connecting to database:", err)
  } else {
    console.log("Database connected successfully at:", res.rows[0].now)
  }
})

async function runMigrations() {
  console.log("Running database migrations (not implemented in this demo)")
  // In a real application, this function would run database migrations
  // using a tool like umzug or similar.
}

// Export the pool for direct queries
export { pool, runMigrations }
