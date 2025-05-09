"use server"

import { pool } from "./db-connection"

/**
 * Generates a new employee ID
 */
export async function generateEmployeeId(): Promise<string> {
  try {
    // Get the next value from the employee_id_seq sequence
    const result = await pool.query("SELECT nextval('employee_id_seq')")
    const nextVal = result.rows[0].nextval

    // Format the ID with leading zeros
    const formattedId = `IPPIS${nextVal.toString().padStart(9, "0")}`

    return formattedId
  } catch (error) {
    console.error("Failed to generate employee ID:", error)
    throw new Error("Failed to generate employee ID")
  }
}

/**
 * Checks if an employee ID exists
 */
export async function employeeIdExists(employeeId: string): Promise<boolean> {
  try {
    const result = await pool.query("SELECT EXISTS(SELECT 1 FROM employees WHERE employee_id = $1)", [employeeId])

    return result.rows[0].exists
  } catch (error) {
    console.error("Failed to check if employee ID exists:", error)
    throw new Error("Failed to check if employee ID exists")
  }
}

/**
 * Reserves an employee ID
 */
export async function reserveEmployeeId(email: string, source: string): Promise<string> {
  try {
    // Generate a new employee ID
    const employeeId = await generateEmployeeId()

    // Reserve the ID by inserting it into the reserved_employee_ids table
    await pool.query(
      `INSERT INTO reserved_employee_ids (employee_id, email, source) 
       VALUES ($1, $2, $3)`,
      [employeeId, email, source],
    )

    return employeeId
  } catch (error) {
    console.error("Failed to reserve employee ID:", error)
    throw new Error("Failed to reserve employee ID")
  }
}

/**
 * Gets an employee by ID
 */
export async function getEmployeeById(employeeId: string) {
  try {
    const result = await pool.query("SELECT * FROM employees WHERE employee_id = $1", [employeeId])

    return result.rows[0] || null
  } catch (error) {
    console.error("Failed to get employee by ID:", error)
    throw new Error("Failed to get employee by ID")
  }
}
