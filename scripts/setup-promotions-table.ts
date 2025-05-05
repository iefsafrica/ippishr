import { neon } from "@neondatabase/serverless"
import fs from "fs"
import path from "path"

async function setupPromotionsTable() {
  try {
    // Read the SQL file
    const sqlFilePath = path.join(process.cwd(), "database", "promotions-schema.sql")
    const sqlContent = fs.readFileSync(sqlFilePath, "utf8")

    // Connect to the database
    const sql = neon(process.env.DATABASE_URL!)

    // Execute the SQL
    await sql(sqlContent)

    console.log("Promotions table created successfully")
  } catch (error) {
    console.error("Error setting up promotions table:", error)
    process.exit(1)
  }
}

// Run the setup if this file is executed directly
if (require.main === module) {
  setupPromotionsTable()
}

export { setupPromotionsTable }
