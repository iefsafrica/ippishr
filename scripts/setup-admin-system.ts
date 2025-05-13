import setupNavigationDb from "./setup-navigation-db"
import setupPageInfoDb from "./setup-page-info-db"

async function setupAdminSystem() {
  try {
    console.log("Setting up admin system...")

    // Run all setup scripts
    await setupNavigationDb()
    await setupPageInfoDb()

    console.log("Admin system setup completed successfully")
  } catch (error) {
    console.error("Admin system setup failed:", error)
    throw error
  }
}

// Execute if this file is run directly
if (require.main === module) {
  setupAdminSystem()
    .then(() => {
      console.log("Admin system setup completed")
      process.exit(0)
    })
    .catch((error) => {
      console.error("Admin system setup failed:", error)
      process.exit(1)
    })
}

export default setupAdminSystem
