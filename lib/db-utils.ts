"use server"

import { pool } from "./db-connection"

/**
 * Executes a database query
 */
export async function executeQuery(query: string, params: any[] = []): Promise<any> {
  try {
    const result = await pool.query(query, params)
    return result.rows
  } catch (error) {
    console.error("Database query error:", error)
    throw new Error("Database query failed")
  }
}

/**
 * Executes a database transaction
 */
export async function executeTransaction(queries: { query: string; params: any[] }[]): Promise<boolean> {
  const client = await pool.connect()

  try {
    await client.query("BEGIN")

    for (const { query, params } of queries) {
      await client.query(query, params)
    }

    await client.query("COMMIT")
    return true
  } catch (error) {
    await client.query("ROLLBACK")
    console.error("Transaction error:", error)
    throw new Error("Transaction failed")
  } finally {
    client.release()
  }
}

/**
 * Checks if a table exists
 */
export async function tableExists(tableName: string): Promise<boolean> {
  try {
    const result = await pool.query(
      `SELECT EXISTS (
         SELECT FROM information_schema.tables 
         WHERE table_schema = 'public' 
         AND table_name = $1
       )`,
      [tableName],
    )

    return result.rows[0].exists
  } catch (error) {
    console.error("Error checking if table exists:", error)
    return false
  }
}

/**
 * Gets the column names for a table
 */
export async function getTableColumns(tableName: string): Promise<string[]> {
  try {
    const result = await pool.query(
      `SELECT column_name 
       FROM information_schema.columns 
       WHERE table_schema = 'public' 
       AND table_name = $1`,
      [tableName],
    )

    return result.rows.map((row) => row.column_name)
  } catch (error) {
    console.error("Error getting table columns:", error)
    return []
  }
}
