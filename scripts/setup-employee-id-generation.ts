import { neon } from "@neondatabase/serverless"
import fs from "fs"
import path from "path"

async function setupEmployeeIdGeneration() {
  try {
    console.log("Setting up employee ID generation...")

    // Read the SQL file
    const sqlFilePath = path.join(process.cwd(), "database", "employee-id-generation.sql")
    const sqlContent = fs.readFileSync(sqlFilePath, "utf8")

    // Connect to the database
    const sql = neon(process.env.DATABASE_URL!)

    // Execute the SQL script
    await sql.query(sqlContent)

    console.log("Employee ID generation setup completed successfully!")

    // Now run the schema updates
    const schemaUpdatePath = path.join(process.cwd(), "database", "schema-update-employee-id.sql")
    const schemaUpdateContent = fs.readFileSync(schemaUpdatePath, "utf8")

    await sql.query(schemaUpdateContent)

    console.log("Schema updates for employee ID completed successfully!")
  } catch (error) {
    console.error("Error setting up employee ID generation:", error)
    process.exit(1)
  }
}

// Run the setup if this script is executed directly
if (require.main === module) {
  setupEmployeeIdGeneration()
}

export { setupEmployeeIdGeneration }
