import { setupHelpDatabase } from "./setup-help-db"

async function main() {
  console.log("Starting help database setup...")

  try {
    const result = await setupHelpDatabase()

    if (result.success) {
      console.log("Help database setup completed successfully!")
      process.exit(0)
    } else {
      console.error("Help database setup failed:", result.error)
      process.exit(1)
    }
  } catch (error) {
    console.error("Unhandled error during help database setup:", error)
    process.exit(1)
  }
}

main()
