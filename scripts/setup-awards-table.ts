import { neon } from "@neondatabase/serverless"
import fs from "fs"
import path from "path"

export async function setupAwardsTable() {
  try {
    const sql = neon(process.env.DATABASE_URL!)

    console.log("Setting up awards table...")

    // Read the SQL file
    const sqlFilePath = path.join(process.cwd(), "database", "awards-schema.sql")
    const sqlContent = fs.readFileSync(sqlFilePath, "utf8")

    // Execute the SQL
    await sql(sqlContent)

    console.log("Awards table setup completed successfully.")
    return { success: true }
  } catch (error) {
    console.error("Error setting up awards table:", error)
    return { success: false, error }
  }
}

// Run the setup if this script is executed directly
if (require.main === module) {
  setupAwardsTable()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error("Setup failed:", error)
      process.exit(1)
    })
}
