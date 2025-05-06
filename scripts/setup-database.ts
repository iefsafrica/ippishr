import { neon } from "@neondatabase/serverless"
import fs from "fs"
import path from "path"

export async function setupDatabase() {
  try {
    const sql = neon(process.env.DATABASE_URL!)

    console.log("Setting up database tables...")

    // Read the SQL files
    const awardsSchemaPath = path.join(process.cwd(), "database", "awards-schema.sql")
    const promotionsSchemaPath = path.join(process.cwd(), "database", "promotions-schema.sql")

    const awardsSchema = fs.readFileSync(awardsSchemaPath, "utf8")
    const promotionsSchema = fs.readFileSync(promotionsSchemaPath, "utf8")

    // Execute the SQL for awards table
    console.log("Creating awards table...")
    await sql(awardsSchema)

    // Execute the SQL for promotions table
    console.log("Creating promotions table...")
    await sql(promotionsSchema)

    console.log("Database setup completed successfully.")
    return { success: true }
  } catch (error) {
    console.error("Error setting up database:", error)
    return { success: false, error }
  }
}

// Run the setup if this script is executed directly
if (require.main === module) {
  setupDatabase()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error("Setup failed:", error)
      process.exit(1)
    })
}
