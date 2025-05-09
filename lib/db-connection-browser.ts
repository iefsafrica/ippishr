/**
 * Browser-compatible stub for database connection
 * This file is used when the code is running in the browser
 */

// Create stub functions that match the server-side API
export const pool = {
  query: async () => {
    throw new Error("Database operations are not available in the browser")
  },
}

export const sqlClient = async () => {
  throw new Error("Database operations are not available in the browser")
}

export async function runMigrations() {
  throw new Error("Database operations are not available in the browser")
}

export async function testConnection() {
  throw new Error("Database operations are not available in the browser")
  return {
    success: false,
    message: "Database operations are not available in the browser",
    timestamp: new Date().toISOString(),
  }
}

export async function getSqlClient() {
  throw new Error("Database operations are not available in the browser")
  return null
}
