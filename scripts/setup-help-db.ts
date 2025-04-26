import { neon } from "@neondatabase/serverless"
import fs from "fs"
import path from "path"

async function setupHelpDatabase() {
  try {
    console.log("Setting up help database tables...")

    const sql = neon(process.env.DATABASE_URL!)

    // Read the SQL schema file
    const schemaPath = path.join(process.cwd(), "database", "help-schema.sql")
    const schema = fs.readFileSync(schemaPath, "utf8")

    // Execute the schema SQL
    await sql(schema)

    console.log("Help database tables created successfully!")
    return { success: true }
  } catch (error) {
    console.error("Error setting up help database:", error)
    return { success: false, error }
  }
}

// Execute if run directly
if (require.main === module) {
  setupHelpDatabase()
    .then((result) => {
      if (result.success) {
        console.log("Help database setup completed successfully")
        process.exit(0)
      } else {
        console.error("Help database setup failed:", result.error)
        process.exit(1)
      }
    })
    .catch((error) => {
      console.error("Unhandled error during help database setup:", error)
      process.exit(1)
    })
}

export { setupHelpDatabase }
