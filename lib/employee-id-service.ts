import { sqlClient } from "./db"

// Generate a new employee ID in the format IPPIS000000001
export async function generateEmployeeId(): Promise<string> {
  try {
    const result = await sqlClient`SELECT generate_employee_id() as employee_id`
    return result[0]?.employee_id
  } catch (error) {
    console.error("Error generating employee ID:", error)
    // Fallback method if the database function fails
    const prefix = "IPPIS"
    const timestamp = Date.now().toString().slice(-6)
    const random = Math.floor(Math.random() * 10000)
      .toString()
      .padStart(4, "0")
    return `${prefix}${timestamp}${random}`
  }
}

// Check if an employee ID exists
export async function employeeIdExists(employeeId: string): Promise<boolean> {
  try {
    const result = await sqlClient`
      SELECT COUNT(*) as count 
      FROM (
        SELECT employee_id FROM employees WHERE employee_id = ${employeeId}
        UNION
        SELECT employee_id FROM pending_employees WHERE employee_id = ${employeeId}
      ) as combined
    `
    return result[0]?.count > 0
  } catch (error) {
    console.error("Error checking if employee ID exists:", error)
    return false
  }
}
