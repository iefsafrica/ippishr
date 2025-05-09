// Browser-compatible database connection stub
// This file is used as a replacement for db-connection.ts in client components

// Create stub functions that warn when called from the browser
export const pool = {
  query: () => {
    console.warn("Database operations are not available in the browser")
    return Promise.reject(new Error("Database operations are not available in the browser"))
  },
}

export const sqlClient = () => {
  console.warn("Database operations are not available in the browser")
  return Promise.reject(new Error("Database operations are not available in the browser"))
}

export const runMigrations = async () => {
  console.warn("Database operations are not available in the browser")
  return false
}

export const testConnection = async () => {
  console.warn("Database operations are not available in the browser")
  return {
    success: false,
    message: "Database operations are not available in the browser",
    timestamp: new Date().toISOString(),
  }
}

export const getSqlClient = () => {
  console.warn("Database operations are not available in the browser")
  return () => Promise.reject(new Error("Database operations are not available in the browser"))
}
